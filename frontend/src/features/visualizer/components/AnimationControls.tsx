import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { VisualizerController } from "@/features/visualizer/hooks/useVisualizerController";
import type { PlaybackSpeed } from "@/types/visualizer";
import { cn } from "@/utils/cn";

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

interface AnimationControlsProps {
  controller: VisualizerController;
}

export function AnimationControls({ controller }: AnimationControlsProps) {
  const {
    currentStepIndex,
    currentScene,
    currentStep,
    totalSteps,
    isPlaying,
    speed,
    voiceNarration,
    showSubtitles,
    isFirstStep,
    isLastStep,
    play,
    pause,
    nextStep,
    prevStep,
    replay,
    goToStep,
    setSpeed,
    toggleVoiceNarration,
    toggleSubtitles,
  } = controller;

  const progressPct =
    totalSteps <= 1
      ? 100
      : Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  const captionText = currentScene
    ? currentScene.subtitle
    : `${currentStep.title}: ${currentStep.explanation}`;

  return (
    <div className="space-y-2.5">
      {showSubtitles ? (
        <div className="rounded-lg border border-slate-800 bg-slate-950/95 px-4 py-2 text-center text-xs leading-relaxed text-slate-200 sm:text-sm">
          {captionText}
        </div>
      ) : null}

      <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/95 px-4 py-2.5">
        {/* Video Scrubber Track */}
        <div className="flex items-center gap-2">
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToStep(idx)}
                aria-label={`Jump to step ${idx + 1}`}
                title={`Step ${idx + 1} of ${totalSteps}`}
                className={cn(
                  "h-2 w-2 rounded-full transition-colors sm:w-2.5",
                  idx === currentStepIndex
                    ? "bg-cyan-300"
                    : idx < currentStepIndex
                      ? "bg-cyan-500/50 hover:bg-cyan-400"
                      : "bg-slate-700 hover:bg-slate-600",
                )}
              />
            ))}
          </div>
        </div>

        {/* Clean Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {isPlaying ? (
              <button
                type="button"
                onClick={pause}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={play}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isLastStep ? "Replay" : "Play"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={prevStep}
              disabled={isFirstStep}
              aria-label="Previous step"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={nextStep}
              disabled={isLastStep}
              aria-label="Next step"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={replay}
              title="Restart from Step 1"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSubtitles}
              title={showSubtitles ? "Hide captions" : "Show captions"}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors",
                showSubtitles
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
              )}
            >
              <Captions className="h-3.5 w-3.5" />
              <span>CC</span>
            </button>

            <button
              type="button"
              onClick={toggleVoiceNarration}
              title={
                voiceNarration ? "Mute spoken explanation" : "Turn on voiceover"
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors",
                voiceNarration
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
              )}
            >
              {voiceNarration ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {voiceNarration ? "Voice On" : "Voice"}
              </span>
            </button>

            <div
              className="flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950 p-0.5"
              role="group"
              aria-label="Playback speed"
            >
              {SPEEDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSpeed(option)}
                  className={cn(
                    "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors",
                    speed === option
                      ? "bg-cyan-500/20 text-cyan-300"
                      : "text-slate-400 hover:text-slate-200",
                  )}
                >
                  {option}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
