import Spinner from "../../components/ui/Spinner.jsx";

export default function AiPolishButton({ content, previewPlatform, aiPolish }) {
  const { polish, status } = aiPolish;
  const loading = status === "loading";

  return (
    <button
      type="button"
      disabled={loading || !content.trim()}
      onClick={() => polish(content, previewPlatform)}
      className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/15 to-indigo-500/15 px-4 py-2.5 text-[13px] font-semibold text-purple-200 transition-all hover:from-purple-500/25 hover:to-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? <Spinner className="h-3.5 w-3.5" /> : <span className="text-[13px]">✦</span>}
      AI Magic Polish
    </button>
  );
}
