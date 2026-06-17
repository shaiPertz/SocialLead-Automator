// Presentational toast. The container/stack lives in ToastProvider.
const STYLES = {
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-200",
  info: "border-white/15 bg-white/10 text-slate-100",
};

const ICONS = {
  success: "✓",
  error: "✕",
  info: "ℹ",
};

export default function Toast({ type = "info", message, onClose }) {
  return (
    <div
      role="status"
      className={`flex animate-fade-in items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-xl ${STYLES[type]}`}
    >
      <span className="mt-0.5 font-bold">{ICONS[type]}</span>
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="text-slate-400 transition-colors hover:text-white"
        aria-label="סגור"
      >
        ✕
      </button>
    </div>
  );
}
