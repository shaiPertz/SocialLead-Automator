import { useEffect } from "react";
import Button from "./Button.jsx";

// Generic confirmation modal. Renders a backdrop + centered glass card.
// Close on Escape or backdrop click maps to onCancel.
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "אישור",
  cancelLabel = "ביטול",
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !loading) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loading, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={() => !loading && onCancel?.()}
    >
      <div
        className="glass-card w-full max-w-sm p-6"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="text-lg font-bold text-ink">{title}</div>
        {message && <p className="mt-2 text-sm leading-relaxed text-slate-400">{message}</p>}

        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="primary" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
