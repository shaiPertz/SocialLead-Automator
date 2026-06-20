import { useState, useEffect } from "react";
import PlatformIcon from "../../components/ui/PlatformIcon.jsx";
import { usePublisher } from "../../hooks/usePublisher.js";
import { useMediaUpload } from "../../hooks/useMediaUpload.js";
import { useAiPolish } from "../../hooks/useAiPolish.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useToast } from "../../hooks/useToast.js";
import { publishPost } from "../../lib/posts.js";
import { PLATFORMS } from "../../lib/platformConfig.js";
import Composer from "./Composer.jsx";
import MediaUploader from "./MediaUploader.jsx";
import StatsCard from "./StatsCard.jsx";
import ScheduleField from "./ScheduleField.jsx";
import PhonePreview from "./PhonePreview.jsx";

export default function PublisherCard() {
  const { state, dispatch, isSubmitDisabled, errors } = usePublisher();
  const mediaUpload = useMediaUpload(dispatch);
  const aiPolish = useAiPolish(dispatch);
  const { user } = useAuth();
  const toast = useToast();

  const activePlatforms = Object.entries(state.platforms)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const [previewIndex, setPreviewIndex] = useState(0);

  // Sync index when user clicks a platform toggle in PlatformSelector
  useEffect(() => {
    const idx = activePlatforms.indexOf(state.previewPlatform);
    if (idx !== -1) setPreviewIndex(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.previewPlatform]);

  // Surface AI Magic Polish failures (incl. daily-quota) as a toast.
  useEffect(() => {
    if (aiPolish.error) toast.error(aiPolish.error.message);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiPolish.error]);

  const safeIndex = activePlatforms.length > 0
    ? Math.min(previewIndex, activePlatforms.length - 1)
    : 0;
  const currentPlatform = activePlatforms[safeIndex] ?? "instagram";

  async function handleSubmit() {
    if (isSubmitDisabled) {
      const firstError = Object.values(errors)[0];
      if (firstError) toast.error(firstError);
      return;
    }

    const willSchedule =
      Boolean(state.scheduledAt) && new Date(state.scheduledAt).getTime() > Date.now();

    dispatch({ type: "SET_STATUS", status: "submitting" });
    // Stage 1: immediate feedback that the request was sent (immediate posts only).
    if (!willSchedule) toast.success("השליחה בוצעה בהצלחה");
    try {
      const { scheduled } = await publishPost(state, user);
      dispatch({ type: "SET_STATUS", status: "success" });
      // Stage 2: only after Make confirmed real success.
      toast.success(scheduled ? "הפוסט תוזמן בהצלחה!" : "הפוסט הועלה בהצלחה!");
    } catch (err) {
      dispatch({ type: "SET_STATUS", status: "error" });
      toast.error(err.message ?? "הפרסום נכשל");
    }
  }

  return (
    <div className="flex flex-col gap-9 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <Composer
          state={state}
          dispatch={dispatch}
          aiPolish={aiPolish}
          onSubmit={handleSubmit}
          submitDisabled={isSubmitDisabled}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.05fr_1fr]">
          <MediaUploader mediaUpload={mediaUpload} mediaItems={state.mediaItems} dispatch={dispatch} />
          <StatsCard />
        </div>

        <ScheduleField scheduledAt={state.scheduledAt} dispatch={dispatch} />
      </div>

      <div className="flex w-full flex-col items-center gap-[18px] xl:w-[400px] xl:flex-shrink-0">
        <div className="text-[11px] font-semibold uppercase tracking-[2px] text-slate-400">
          Live Device Preview
        </div>

        <div className="relative flex items-center justify-center gap-4">
          {activePlatforms.length > 1 && (
            <button
              type="button"
              onClick={() => setPreviewIndex((i) => (i === 0 ? activePlatforms.length - 1 : i - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          <PhonePreview platform={currentPlatform} text={state.content} mediaItems={state.mediaItems} />

          {activePlatforms.length > 1 && (
            <button
              type="button"
              onClick={() => setPreviewIndex((i) => (i === activePlatforms.length - 1 ? 0 : i + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}
        </div>

        {activePlatforms.length > 1 && (
          <div className="flex items-center gap-2">
            {activePlatforms.map((p, i) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreviewIndex(i)}
                title={PLATFORMS[p].label}
                className={[
                  "flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200",
                  i === safeIndex
                    ? "border-transparent text-white shadow-[0_0_14px_rgba(99,102,241,0.5)]"
                    : "border-white/10 bg-white/5 text-slate-500 hover:text-slate-300",
                ].join(" ")}
                style={i === safeIndex ? { background: "linear-gradient(135deg,#6366f1,#a855f7)" } : undefined}
              >
                <PlatformIcon platform={p} size={14} />
              </button>
            ))}
          </div>
        )}

        <div className="font-mono text-[11px] tracking-wide text-slate-600">
          מתעדכן בזמן אמת · {PLATFORMS[currentPlatform]?.label ?? ""}
        </div>
      </div>
    </div>
  );
}
