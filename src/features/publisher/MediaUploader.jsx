import { useRef } from "react";
import Spinner from "../../components/ui/Spinner.jsx";

export default function MediaUploader({ mediaUpload }) {
  const inputRef = useRef(null);
  const { uploadStatus, mediaUrl, error, upload, clear } = mediaUpload;

  function handleFile(file) {
    if (!file) return;
    upload(file);
  }

  if (uploadStatus === "done" && mediaUrl) {
    return (
      <div className="relative flex min-h-[164px] items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.03]">
        <img src={mediaUrl} alt="תצוגה מקדימה" className="h-full max-h-[164px] w-full object-cover" />
        <button
          type="button"
          onClick={clear}
          className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80"
        >
          הסר ✕
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className="flex min-h-[164px] cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-white/15 bg-white/[0.03] p-7 text-center backdrop-blur-md transition-all hover:border-indigo-brand/55 hover:bg-indigo-brand/5"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {uploadStatus === "uploading" ? (
        <>
          <Spinner className="h-7 w-7 text-indigo-brand" />
          <div className="text-sm font-semibold text-slate-200">מעלה תמונה…</div>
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
          <div className="text-sm font-semibold text-slate-200">גרור תמונה או לחץ להעלאה</div>
          <div className="text-xs text-slate-500">
            העלאה אוטומטית דרך{" "}
            <span className="font-mono text-[11px] text-slate-400">Supabase Storage</span>
          </div>
          {uploadStatus === "error" && (
            <div className="text-xs text-rose-400">{error}</div>
          )}
        </>
      )}
    </div>
  );
}
