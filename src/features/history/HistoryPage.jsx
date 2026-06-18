import { useMemo, useState } from "react";
import AuroraBackground from "../../components/ui/AuroraBackground.jsx";
import AppHeader from "../../components/layout/AppHeader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import { usePostHistory } from "./usePostHistory.js";
import PostList from "./PostList.jsx";

const FILTERS = [
  { key: "all", label: "הכל", statuses: ["sent", "error"] },
  { key: "sent", label: "נשלחו", statuses: ["sent"] },
  { key: "error", label: "נכשלו", statuses: ["error"] },
];

// Sent + failed posts — view only. Filter by sent / failed. (Scheduled posts
// live on the Scheduled page; failed posts land here so they're visible.)
export default function HistoryPage() {
  const [filter, setFilter] = useState("all");
  const statuses = useMemo(
    () => FILTERS.find((f) => f.key === filter)?.statuses ?? ["sent", "error"],
    [filter],
  );
  const { posts, loading, error } = usePostHistory(statuses);

  return (
    <div className="relative min-h-screen overflow-x-hidden px-6 py-10 md:px-12">
      <AuroraBackground />
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <AppHeader />

        <div className="mx-auto max-w-[920px]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-50">היסטוריית פוסטים</h1>
              <p className="mt-1 text-sm text-slate-400">
                פוסטים שנשלחו או נכשלו. לצפייה בלבד.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={[
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                    filter === f.key ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200",
                  ].join(" ")}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Spinner className="h-8 w-8 text-indigo-brand" />
            </div>
          ) : error ? (
            <div className="glass-card p-8 text-center text-sm text-rose-300">{error}</div>
          ) : posts.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <div className="text-base font-semibold text-slate-200">אין פוסטים להצגה</div>
              <p className="mt-1 text-sm text-slate-500">פוסטים שיפורסמו (או ייכשלו) יופיעו כאן.</p>
            </div>
          ) : (
            <PostList posts={posts} readOnly />
          )}
        </div>
      </div>
    </div>
  );
}
