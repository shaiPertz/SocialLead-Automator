import Button from "../../components/ui/Button.jsx";
import PlatformIcon from "../../components/ui/PlatformIcon.jsx";
import { PLATFORMS, PLATFORM_KEYS } from "../../lib/platformConfig.js";

const dateFmt = new Intl.DateTimeFormat("he-IL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const formatDate = (iso) => (iso ? dateFmt.format(new Date(iso)) : "");

const STATUS_BADGE = {
  scheduled: { className: "bg-amber-400/15 text-amber-300", label: (p) => `מתוזמן · ${formatDate(p.scheduled_at)}` },
  sending: { className: "bg-sky-400/15 text-sky-300", label: () => "נשלח…" },
  sent: { className: "bg-emerald-400/15 text-emerald-300", label: () => "פורסם" },
  error: { className: "bg-rose-400/15 text-rose-300", label: () => "נכשל — נסה שוב" },
};

export default function PostCard({ post, onEdit, onDelete, readOnly = false }) {
  const activePlatforms = PLATFORM_KEYS.filter((key) => post.platforms?.[key]);
  const badge = STATUS_BADGE[post.status] ?? STATUS_BADGE.sent;

  // New posts carry media_items; fall back to the legacy single media_url.
  const mediaItems =
    post.media_items ?? (post.media_url ? [{ url: post.media_url, type: "image" }] : []);
  const first = mediaItems[0];

  return (
    <div className="glass-card flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
      {first && (
        <div className="relative h-24 w-full shrink-0 sm:w-24">
          {first.type === "video" ? (
            <video src={first.url} className="h-24 w-full rounded-2xl object-cover sm:w-24" muted playsInline preload="metadata" />
          ) : (
            <img src={first.url} alt="" className="h-24 w-full rounded-2xl object-cover sm:w-24" />
          )}
          {first.type === "video" && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </span>
          )}
          {mediaItems.length > 1 && (
            <span className="absolute right-1 top-1 rounded-full bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              +{mediaItems.length - 1}
            </span>
          )}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={["rounded-full px-3 py-1 text-[11px] font-semibold", badge.className].join(" ")}>
            {badge.label(post)}
          </span>
          <span className="text-[11px] text-slate-500">נוצר · {formatDate(post.created_at)}</span>
        </div>

        <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">
          {post.content}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-400">
            {activePlatforms.map((key) => (
              <span key={key} title={PLATFORMS[key].label} style={{ color: PLATFORMS[key].color }}>
                <PlatformIcon platform={key} size={16} />
              </span>
            ))}
          </div>

          {!readOnly && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="px-4 py-2 text-xs" onClick={() => onEdit(post)}>
                ערוך
              </Button>
              <Button
                variant="ghost"
                className="px-4 py-2 text-xs text-rose-300 hover:text-rose-200"
                onClick={() => onDelete(post)}
              >
                מחק
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
