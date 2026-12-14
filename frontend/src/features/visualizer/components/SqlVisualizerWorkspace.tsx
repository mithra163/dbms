import { useEffect, useMemo, useState } from "react";
import { LayoutGroup } from "framer-motion";
import {
  Bot,
  Film,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Table2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  buildVisualizerAIContext,
  useAITeacher,
} from "@/features/ai-teacher";
import { AnimationControls } from "@/features/visualizer/components/AnimationControls";
import { DatabaseTableView } from "@/features/visualizer/components/DatabaseTableView";
import { DbmsVideoStage } from "@/features/visualizer/components/DbmsVideoStage";
import { ParameterControlsPanel } from "@/features/visualizer/components/ParameterControlsPanel";
import { ResultTableView } from "@/features/visualizer/components/ResultTableView";
import {
  generateExecutionTrace,
  getDefaultParamsForTopic,
  getVisualizerCapabilities,
} from "@/features/visualizer/engine/traceGenerator";
import { expandTraceToVideoScenes } from "@/features/visualizer/engine/videoSceneExpander";
import { useVisualizerController } from "@/features/visualizer/hooks/useVisualizerController";
import type {
  ExecutionTrace,
  VisualizerControlCapabilities,
  VisualizerParameters,
} from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface SqlVisualizerWorkspaceProps {
  topicId: string;
  lessonExecutionSteps: string[];
  externalTrace?: ExecutionTrace | null;
  titleOverride?: string;
}

export function SqlVisualizerWorkspace({
  topicId,
  externalTrace = null,
}: SqlVisualizerWorkspaceProps) {
  const [params, setParams] = useState<VisualizerParameters>(() =>
    getDefaultParamsForTopic(topicId),
  );

  useEffect(() => {
    setParams(getDefaultParamsForTopic(topicId));
  }, [topicId]);

  const capabilities = useMemo(
    () => (externalTrace ? {} : getVisualizerCapabilities(topicId)),
    [externalTrace, topicId],
  );

  const trace = useMemo(
    () => externalTrace ?? generateExecutionTrace(topicId, params),
    [externalTrace, topicId, params],
  );

  if (!trace) {
    return null;
  }

  return (
    <SqlVisualizerInner
      key={externalTrace ? trace.traceId : topicId}
      trace={trace}
      capabilities={capabilities}
      params={params}
      onUpdateParams={(patch) => setParams((prev) => ({ ...prev, ...patch }))}
    />
  );
}

function SqlVisualizerInner({
  trace,
  capabilities,
  params,
  onUpdateParams,
}: {
  trace: ExecutionTrace;
  capabilities: VisualizerControlCapabilities;
  params: VisualizerParameters;
  onUpdateParams: (patch: Partial<VisualizerParameters>) => void;
}) {
  const scenes = useMemo(() => expandTraceToVideoScenes(trace), [trace]);
  const controller = useVisualizerController(trace, scenes);
  const { currentStep, currentScene, currentStepIndex, totalSteps } = controller;
  const { setVisualizerContext, openPanel } = useAITeacher();

  const [viewMode, setViewMode] = useState<"motion" | "grid">("motion");
  const [showInputs, setShowInputs] = useState<boolean>(false);
  const [theaterFullscreen, setTheaterFullscreen] = useState<boolean>(false);

  const hasInteractiveParams = Object.values(capabilities).some(Boolean);

  useEffect(() => {
    setVisualizerContext(
      buildVisualizerAIContext({ trace, step: currentStep, totalSteps }),
    );
    return () => {
      setVisualizerContext(null);
    };
  }, [currentStep, setVisualizerContext, totalSteps, trace]);

  const activeTables = currentStep.inputTableIds
    .map((id) => currentStep.overrideTables?.[id] ?? trace.initialTables[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const content = (
    <Card
      className={cn(
        "space-y-4 border-slate-800 bg-slate-950/95 p-5 sm:p-6",
        theaterFullscreen &&
          "fixed inset-3 z-40 overflow-y-auto border-cyan-500/40 shadow-2xl",
      )}
    >
      {/* Top Bar inspired by clean reference video frame */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold tracking-tight text-slate-50">
            {currentScene ? currentScene.headline : currentStep.title}
          </h3>
          {trace.dialectNote ? (
            <p className="mt-0.5 text-xs text-slate-400">{trace.dialectNote}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
            Step {currentStepIndex + 1} of {totalSteps}
          </span>

          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode("motion")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors",
                viewMode === "motion"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              <Film className="h-3 w-3" />
              <span>Visual Stage</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors",
                viewMode === "grid"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              <Table2 className="h-3 w-3" />
              <span>Full Grid</span>
            </button>
          </div>

          {hasInteractiveParams ? (
            <button
              type="button"
              onClick={() => setShowInputs((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                showInputs
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Custom Input</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => openPanel("visualizer")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-500/40"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            onClick={() => setTheaterFullscreen((prev) => !prev)}
            title={theaterFullscreen ? "Exit theater view" : "Expand video stage"}
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            {theaterFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible custom input bar (hidden by default to prevent visual clutter) */}
      {showInputs && hasInteractiveParams ? (
        <ParameterControlsPanel
          capabilities={capabilities}
          params={params}
          onChange={onUpdateParams}
        />
      ) : null}

      {/* Main Clean Video Stage or Classic Full Table Grid */}
      {viewMode === "motion" && currentScene ? (
        <DbmsVideoStage trace={trace} scene={currentScene} />
      ) : (
        <LayoutGroup id={`grid-${trace.traceId}`}>
          <div className="grid items-start gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {activeTables.map((table) => (
                <DatabaseTableView
                  key={table.id}
                  table={table}
                  highlight={currentStep.tableHighlights[table.id]}
                />
              ))}
            </div>
            <div className="lg:col-span-5">
              <ResultTableView
                table={currentStep.outputTable}
                isFinal={currentStep.isFinal}
              />
            </div>
          </div>
        </LayoutGroup>
      )}

      {/* Cinema Playback & Caption Bar */}
      <AnimationControls controller={controller} />
    </Card>
  );

  return (
    <>
      {theaterFullscreen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-950/90 backdrop-blur-xs"
          onClick={() => setTheaterFullscreen(false)}
          aria-hidden="true"
        />
      ) : null}
      {content}
    </>
  );
}
