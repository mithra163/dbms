import { Fragment, useState } from "react";
import { Check, Copy, PlaySquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ExplanationCardProps {
  content: string;
  isError?: boolean;
}

function renderInlineFormatting(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((segment, index) => {
    if (segment.startsWith("`") && segment.endsWith("`") && segment.length >= 2) {
      return (
        <code
          key={index}
          className="rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] text-cyan-200"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    if (
      segment.startsWith("**") &&
      segment.endsWith("**") &&
      segment.length >= 4
    ) {
      return (
        <strong key={index} className="font-semibold text-slate-100">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={index}>{segment}</Fragment>;
  });
}

function SqlCodeBlock({ code, lang }: { code: string; lang: string }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const isSql = !lang || lang.toLowerCase().includes("sql");

  const handleCopy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-3 py-1.5 text-[10px]">
        <span className="font-mono uppercase tracking-wider text-slate-400">
          {lang || "sql"}
        </span>
        <div className="flex items-center gap-2">
          {isSql ? (
            <button
              type="button"
              onClick={() =>
                navigate("/playground", {
                  state: { initialQuery: code.trim() },
                })
              }
              className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
            >
              <PlaySquare className="h-3 w-3" />
              <span>Run in Playground</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-emerald-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function ExplanationCard({ content, isError }: ExplanationCardProps) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div
      className={
        isError
          ? "space-y-2 text-xs leading-relaxed text-rose-200 sm:text-sm"
          : "space-y-2 text-xs leading-relaxed text-slate-200 sm:text-sm"
      }
    >
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const lang =
            firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : "sql";
          const code =
            firstNewline !== -1
              ? inner.slice(firstNewline + 1).trimEnd()
              : inner.trim();
          return <SqlCodeBlock key={idx} code={code} lang={lang} />;
        }

        const lines = seg.split("\n");
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
                const headingText = trimmed.replace(/^#{2,3}\s+/, "");
                return (
                  <h4
                    key={lineIdx}
                    className="pt-1 text-xs font-semibold uppercase tracking-wide text-cyan-300"
                  >
                    {renderInlineFormatting(headingText)}
                  </h4>
                );
              }

              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                    <p className="flex-1">
                      {renderInlineFormatting(trimmed.slice(2))}
                    </p>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="font-mono text-[11px] font-semibold text-cyan-400">
                      {match?.[1]}
                    </span>
                    <p className="flex-1">
                      {renderInlineFormatting(match?.[2] ?? trimmed)}
                    </p>
                  </div>
                );
              }

              return <p key={lineIdx}>{renderInlineFormatting(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
