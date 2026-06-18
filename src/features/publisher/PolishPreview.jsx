// Non-destructive preview of AI Magic Polish suggestions. Shows each rewrite
// variant with a "use this" action (applies it to the composer); the user can
// also discard them all. Renders nothing until suggestions exist.
export default function PolishPreview({ aiPolish }) {
  const { suggestions, accept, discard } = aiPolish;
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="border-t border-white/[0.08] px-6 py-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-purple-200">
          <span className="text-[13px]">✦</span>
          {suggestions.length > 1
            ? `הצעות AI Magic Polish · ${suggestions.length} נוסחים לבחירה`
            : "הצעת AI Magic Polish"}
        </div>
        <button
          type="button"
          onClick={discard}
          className="text-[12px] font-medium text-slate-400 transition-colors hover:text-slate-200"
        >
          ✕ התעלם מהכול
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {suggestions.map((s, i) => (
          <div key={i} className="rounded-xl border border-purple-500/20 bg-purple-500/[0.06] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-purple-300/80">
                נוסח {i + 1}
              </span>
              <span className="font-mono text-[11px] text-slate-500">{s.length} תווים</span>
            </div>

            <div dir="auto" className="whitespace-pre-wrap text-[15px] leading-[1.7] text-ink">
              {s}
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => accept(s)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-transparent bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-2 text-[13px] font-semibold text-white transition-all hover:from-purple-400 hover:to-indigo-400"
              >
                ✓ השתמש בנוסח זה
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
