import { AlertTriangle, RotateCcw } from "lucide-react";

interface DatabaseResetDialogProps {
  open: boolean;
  isResetting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DatabaseResetDialog({
  open,
  isResetting,
  onCancel,
  onConfirm,
}: DatabaseResetDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-db-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h3
              id="reset-db-title"
              className="text-base font-semibold text-slate-100"
            >
              Reset Session Database?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              This restores only your current session&apos;s in-memory database
              back to the original 5 University Database tables (DEPARTMENTS,
              STUDENTS, COURSES, ENROLLMENTS, FACULTY). Custom tables, inserts,
              updates, and open transactions in this session will be discarded.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isResetting}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isResetting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-400 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isResetting ? "Resetting..." : "Confirm Reset"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
