// Non-destructive preview of an AI Magic Polish suggestion. Shows the rewritten
// text with Accept (apply to the composer) / Discard (drop) actions. Renders
// nothing until a suggestion exists.
export default function PolishPreview({ aiPolish }) {
  const { suggestion, accept, discard } = aiPolish;
  if (!suggestion) return null;

  return (
    <div className="border-t border-white/[0.08] px-6 py-4">
      <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-purple-200">
        <span className="text-[13px]">✦</span>
        הצעת AI Magic Polish
      </div>

      <div
        dir="auto"
        className="whitespace-pre-wrap rounded-xl border border-purple-500/20 bg-purple-500/[0.06] px-4 py-3 text-[15px] leading-[1.7] text-ink"
      >
        {suggestion}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={accept}
          className="inline-flex items-center gap-1.5 rounded-xl border border-transparent bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-2 text-[13px] font-semibold text-white transition-all hover:from-purple-400 hover:to-indigo-400"
        >
          ✓ אישור
        </button>
        <button
          type="button"
          onClick={discard}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-[13px] font-semibold text-slate-300 transition-all hover:bg-white/10 hover:text-slate-100"
        >
          ✕ דחייה
        </button>
      </div>
    </div>
  );
}
