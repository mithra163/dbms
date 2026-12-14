import { useEffect, useRef } from "react";
import Editor, { type Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import type { SqlErrorInfo } from "@/types/playground";

interface SqlEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onExecute: () => void;
  error?: SqlErrorInfo | null;
}

export function SqlEditor({
  value,
  onChange,
  onExecute,
  error,
}: SqlEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const executeRef = useRef(onExecute);

  useEffect(() => {
    executeRef.current = onExecute;
  }, [onExecute]);

  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;

    const model = ed.getModel();
    if (!model) return;

    if (error && error.line) {
      const line = Math.max(1, Math.min(model.getLineCount(), error.line));
      const startCol = Math.max(1, error.column ?? 1);
      const maxCol = model.getLineMaxColumn(line);

      monaco.editor.setModelMarkers(model, "sqlvision-sqlite", [
        {
          startLineNumber: line,
          endLineNumber: line,
          startColumn: Math.min(startCol, maxCol),
          endColumn: maxCol,
          message: error.message,
          severity: monaco.MarkerSeverity.Error,
        },
      ]);
    } else {
      monaco.editor.setModelMarkers(model, "sqlvision-sqlite", []);
    }
  }, [error, value]);

  const handleMount = (
    ed: editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) => {
    editorRef.current = ed;
    monacoRef.current = monaco;

    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      executeRef.current();
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <Editor
        height="260px"
        defaultLanguage="sql"
        theme="vs-dark"
        value={value}
        onChange={(next) => onChange(next ?? "")}
        onMount={handleMount}
        loading={
          <div className="flex h-[260px] items-center justify-center bg-slate-950 font-mono text-xs text-slate-400">
            Loading SQL Editor...
          </div>
        }
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: "line",
          suggestOnTriggerCharacters: true,
        }}
      />
    </div>
  );
}
