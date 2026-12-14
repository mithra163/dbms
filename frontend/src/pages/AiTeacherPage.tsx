import { AlertCircle, BookOpen, Bot, Cpu, GraduationCap, Shield } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AITeacherPanel, useAITeacher } from "@/features/ai-teacher";
import type { HealthCheckState } from "@/hooks/useHealthCheck";
import type { TeachingMode } from "@/types/ai";

interface AiTeacherPageProps {
  health: HealthCheckState;
}

const TEACHING_MODES: Array<{
  mode: TeachingMode;
  title: string;
  description: string;
  samplePrompt: string;
}> = [
  {
    mode: "concept",
    title: "Concept Teacher",
    description:
      "Plain-language definitions, real analogies, University DB examples, and common misconceptions.",
    samplePrompt:
      "What is normalization and why do we move from 1NF to 2NF and 3NF?",
  },
  {
    mode: "syntax",
    title: "SQL Syntax Teacher",
    description:
      "Clause-by-clause SQL breakdown using STUDENTS, DEPARTMENTS, COURSES, and ENROLLMENTS.",
    samplePrompt:
      "Explain every clause in: SELECT department_id, COUNT(*) FROM STUDENTS GROUP BY department_id HAVING COUNT(*) > 1;",
  },
  {
    mode: "practice",
    title: "Practice Coach",
    description:
      "Generates beginner-to-advanced exercises and gives progressive hints without spoiling answers.",
    samplePrompt:
      "Give me a Beginner JOIN exercise on STUDENTS and DEPARTMENTS without showing the solution.",
  },
];

export function AiTeacherPage({ health }: AiTeacherPageProps) {
  const aiInfo = health.data?.ai;
  const { sendMessage, setActiveMode } = useAITeacher();

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="accent">Google Gen AI SDK (Backend)</StatusBadge>
            <StatusBadge tone={aiInfo?.configured ? "success" : "neutral"}>
              {aiInfo?.configured ? "AI Ready" : "API Key Required"}
            </StatusBadge>
          </div>
          <h2 className="text-xl font-semibold text-slate-100">
            AI DBMS Teacher Studio
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
            Ask conceptual DBMS questions, analyze SQL syntax, diagnose SQLite
            errors, or practice with progressive hints. Requests stay strictly
            within DBMS & SQL and route exclusively through FastAPI.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-xs">
          <div className="flex items-center gap-2 font-medium text-slate-200">
            <Bot className="h-4 w-4 text-cyan-400" />
            <span>Backend AI Configuration</span>
          </div>
          <div className="mt-2 space-y-1 font-mono text-slate-400">
            <p>Provider: {aiInfo?.provider ?? "google-genai"}</p>
            <p>Model: {aiInfo?.model ?? "gemini-3.5-flash-lite"}</p>
            <p>
              Status:{" "}
              <span
                className={
                  aiInfo?.configured ? "text-emerald-400" : "text-amber-300"
                }
              >
                {aiInfo
                  ? aiInfo.configured
                    ? "GEMINI_API_KEY configured"
                    : "GEMINI_API_KEY not set"
                  : "Backend offline"}
              </span>
            </p>
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Main Interactive Tutor Chat */}
        <div className="lg:col-span-8">
          <AITeacherPanel variant="embedded" />
        </div>

        {/* Pedagogical Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <GraduationCap className="h-4 w-4 text-cyan-400" />
              <span>Teaching Modes</span>
            </div>

            <div className="space-y-2.5">
              {TEACHING_MODES.map((item) => (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => {
                    setActiveMode(item.mode);
                    void sendMessage(item.samplePrompt, { mode: item.mode });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-left transition-colors hover:border-cyan-500/40 hover:bg-slate-900"
                >
                  <p className="text-xs font-semibold text-cyan-300">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-3 p-4 text-xs text-slate-400">
            <div className="flex items-start gap-2.5">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="font-semibold text-slate-200">
                  Real Execution Source of Truth
                </p>
                <p className="mt-0.5 leading-relaxed">
                  SQL queries and intermediate steps always come from SQLite or
                  the deterministic Phase 4 visualizer—never fabricated by the LLM.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-slate-800/80 pt-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <div>
                <p className="font-semibold text-slate-200">
                  Context-Aware Floating Tutor
                </p>
                <p className="mt-0.5 leading-relaxed">
                  Open the AI Teacher drawer inside any Lesson, Visualizer step,
                  or SQL Playground query to automatically attach live context.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-slate-800/80 pt-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold text-slate-200">API Key Isolation</p>
                <p className="mt-0.5 leading-relaxed">
                  <code className="text-slate-200">GEMINI_API_KEY</code> remains
                  exclusively in the backend environment and never enters React
                  bundles.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-slate-800/80 pt-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-slate-200">
                  SQLite Dialect Awareness
                </p>
                <p className="mt-0.5 leading-relaxed">
                  Whenever syntax differs across SQLite, PostgreSQL, or MySQL,
                  the teacher highlights those differences explicitly.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
