import Spinner from "../../components/ui/Spinner.jsx";

// `platforms` is the list of currently-active (selected) platforms; the
// polish runs once per platform so each result is tailored to it. Falls back
// to `previewPlatform` alone if nothing is active yet.
export default function AiPolishButton({ content, platforms, previewPlatform, aiPolish }) {
  const { polish, status, remaining } = aiPolish;
  const loading = status === "loading";
  const targets = platforms && platforms.length > 0 ? platforms : [previewPlatform];
  const insufficientQuota = remaining != null && targets.length > remaining;

  return (
    <div className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={loading || !content.trim() || insufficientQuota}
        onClick={() => polish(content, targets)}
        className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/15 to-indigo-500/15 px-4 py-2.5 text-[13px] font-semibold text-purple-200 transition-all hover:from-purple-500/25 hover:to-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? <Spinner className="h-3.5 w-3.5" /> : <span className="text-[13px]">✦</span>}
        AI Magic Polish{targets.length > 1 ? ` · ${targets.length} פלטפורמות` : ""}
      </button>
      {insufficientQuota && (
        <span className="text-[11px] text-amber-400">
          נותרו {remaining} ליטושים, נדרשים {targets.length} לכל הפלטפורמות שנבחרו
        </span>
      )}
    </div>
  );
}
