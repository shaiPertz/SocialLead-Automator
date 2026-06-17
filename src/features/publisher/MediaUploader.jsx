import { useRef } from "react";
import Spinner from "../../components/ui/Spinner.jsx";
import { MAX_MEDIA_ITEMS } from "../../lib/platformConfig.js";

// Renders the media gallery (images + videos) plus an upload tile. The gallery's
// source of truth is `mediaItems` (in the publisher reducer); this component only
// triggers uploads and dispatches removals.
export default function MediaUploader({ mediaUpload, mediaItems = [], dispatch }) {
  const inputRef = useRef(null);
  const { uploadStatus, error, warning, upload } = mediaUpload;

  const remaining = MAX_MEDIA_ITEMS - mediaItems.length;
  const isFull = remaining <= 0;

  function handleFiles(files) {
    const list = Array.from(files ?? []);
    if (list.length === 0 || isFull) return;
    upload(list.slice(0, remaining)); // never exceed the cap
  }

  const hasItems = mediaItems.length > 0;

  return (
    <div className="flex flex-col gap-3">
      {hasItems && (
        <div className="grid grid-cols-3 gap-2.5">
          {mediaItems.map((item, i) => (
            <div
              key={`${item.url}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
            >
              {item.type === "video" ? (
                <>
                  <video src={item.url} className="h-full w-full object-cover" muted playsInline preload="metadata" />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </span>
                  </div>
                </>
              ) : (
                <img src={item.url} alt="" className="h-full w-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => dispatch({ type: "REMOVE_MEDIA", index: i })}
                aria-label="הסר"
                className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white transition-colors hover:bg-black/80"
              >
                ✕
              </button>
            </div>
          ))}

          {!isFull && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-white/15 bg-white/[0.03] text-slate-400 transition-all hover:border-indigo-brand/55 hover:bg-indigo-brand/5"
            >
              {uploadStatus === "uploading" ? (
                <Spinner className="h-6 w-6 text-indigo-brand" />
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className="text-[11px] font-semibold">הוסף מדיה</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = ""; // allow re-selecting the same file
        }}
      />

      {!hasItems && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          className="flex min-h-[164px] cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-white/15 bg-white/[0.03] p-7 text-center backdrop-blur-md transition-all hover:border-indigo-brand/55 hover:bg-indigo-brand/5"
        >
          {uploadStatus === "uploading" ? (
            <>
              <Spinner className="h-7 w-7 text-indigo-brand" />
              <div className="text-sm font-semibold text-slate-200">מעלה מדיה…</div>
            </>
          ) : (
            <>
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full text-indigo-200"
                style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(168,85,247,0.2))" }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 16V4M6 10l6-6 6 6" />
                  <path d="M4 20h16" />
                </svg>
              </div>
              <div className="text-sm font-semibold text-slate-200">גרור תמונות או סרטון, או לחץ להעלאה</div>
              <div className="text-xs text-slate-500">
                עד {MAX_MEDIA_ITEMS} פריטים · העלאה אוטומטית דרך{" "}
                <span className="font-mono text-[11px] text-slate-400">Supabase Storage</span>
              </div>
              {uploadStatus === "error" && <div className="text-xs text-rose-400">{error}</div>}
            </>
          )}
        </div>
      )}

      {hasItems && (
        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>
            {mediaItems.length}/{MAX_MEDIA_ITEMS} פריטים
          </span>
          {uploadStatus === "error" && <span className="text-rose-400">{error}</span>}
        </div>
      )}

      {warning && <div className="px-1 text-[11px] text-amber-400">⚠ {warning}</div>}
    </div>
  );
}
