import { useEffect, useState } from "react";
import { usePublisher } from "../../hooks/usePublisher.js";
import { useMediaUpload } from "../../hooks/useMediaUpload.js";
import { useToast } from "../../hooks/useToast.js";
import { rowToState } from "../../lib/posts.js";
import Button from "../../components/ui/Button.jsx";
import PlatformSelector from "../publisher/PlatformSelector.jsx";
import MediaUploader from "../publisher/MediaUploader.jsx";
import ScheduleField from "../publisher/ScheduleField.jsx";

// Edit modal — reuses the publisher reducer (seeded from the post) so it gets
// the same validation rules and field components as the main composer.
export default function EditPostModal({ post, onSave, onClose }) {
  const { state, dispatch, isSubmitDisabled, errors } = usePublisher(rowToState(post));
  const mediaUpload = useMediaUpload(dispatch);
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  async function handleSave() {
    if (isSubmitDisabled) {
      const firstError = Object.values(errors)[0];
      if (firstError) toast.error(firstError);
      return;
    }
    setSaving(true);
    try {
      await onSave(post.id, state);
      toast.success("הפוסט עודכן");
      onClose();
    } catch (err) {
      toast.error(err.message ?? "עדכון הפוסט נכשל");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={() => !saving && onClose()}
    >
      <div
        className="glass-card my-auto flex w-full max-w-lg flex-col gap-4 p-6"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-ink">עריכת פוסט</div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 transition-colors hover:text-white"
            aria-label="סגור"
          >
            ✕
          </button>
        </div>

        <PlatformSelector
          platforms={state.platforms}
          previewPlatform={state.previewPlatform}
          dispatch={dispatch}
        />

        <textarea
          value={state.content}
          onChange={(e) => dispatch({ type: "SET_CONTENT", text: e.target.value })}
          placeholder="על מה נדבר היום?…"
          className="min-h-[140px] w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-base leading-[1.7] text-ink outline-none placeholder:text-slate-500 focus:border-indigo-brand/50"
        />

        <MediaUploader mediaUpload={mediaUpload} mediaItems={state.mediaItems} dispatch={dispatch} />

        <ScheduleField scheduledAt={state.scheduledAt} dispatch={dispatch} />

        <div className="mt-2 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            ביטול
          </Button>
          <Button variant="primary" onClick={handleSave} loading={saving} disabled={isSubmitDisabled}>
            שמור שינויים
          </Button>
        </div>
      </div>
    </div>
  );
}
