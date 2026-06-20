import { useEffect, useState } from "react";
import { PLATFORMS } from "../../lib/platformConfig.js";
import PlatformIcon from "../../components/ui/PlatformIcon.jsx";

// Non-destructive preview of AI Magic Polish results. `results` is grouped by
// platform — `[{ platform, suggestions }]` — since each platform gets its own
// tailored variants. When several platforms were polished, a tab row lets the
// user switch between them; only the active tab's variants are shown. Shows
// each rewrite with a "use this" action (applies it to the composer); the
// user can also discard everything. Renders nothing until results exist.
export default function PolishPreview({ aiPolish }) {
  const { results, accept, discard } = aiPolish;
  const [activeTab, setActiveTab] = useState(null);

  // Reset to the first platform whenever a new batch of results arrives.
  useEffect(() => {
    setActiveTab(results?.[0]?.platform ?? null);
  }, [results]);

  if (!results || results.length === 0) return null;

  const multiPlatform = results.length > 1;
  const active = results.find((r) => r.platform === activeTab) ?? results[0];

  return (
    <div className="border-t border-white/[0.08] px-6 py-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-purple-200">
          <span className="text-[13px]">✦</span>
          {multiPlatform
            ? `הצעות AI Magic Polish · ${results.length} פלטפורמות`
            : active.suggestions.length > 1
              ? `הצעות AI Magic Polish · ${active.suggestions.length} נוסחים לבחירה`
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

      {multiPlatform && (
        <>
          <div className="mb-3 text-[12px] text-slate-400">
            הטקסט משותף לכל הפלטפורמות בפוסט — הנוסח שתבחר יחול על כולן.
          </div>

          <div className="mb-4 flex gap-2">
            {results.map(({ platform }) => {
              const isActive = platform === active.platform;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setActiveTab(platform)}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? "border-transparent text-white"
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                  }`}
                  style={
                    isActive
                      ? { background: "linear-gradient(135deg, rgba(99,102,241,0.55), rgba(168,85,247,0.4))" }
                      : undefined
                  }
                >
                  <PlatformIcon platform={platform} size={13} />
                  {PLATFORMS[platform]?.label ?? platform}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3">
        {active.suggestions.map((s, i) => (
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
