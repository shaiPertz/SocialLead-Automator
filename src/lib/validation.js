import { PLATFORMS, PLATFORM_KEYS } from "./platformConfig.js";

// Pure validation — derived from state at render time, never stored in state.
export function validatePublisher(state) {
  const errors = {};
  const selected = PLATFORM_KEYS.filter((key) => state.platforms[key]);

  if (!state.content.trim()) {
    errors.content = "התוכן לא יכול להיות ריק";
  }

  if (selected.length === 0) {
    errors.platforms = "בחר לפחות רשת אחת";
  }

  const overLimit = selected.filter(
    (key) => state.content.length > PLATFORMS[key].limit,
  );
  if (overLimit.length > 0) {
    errors.length = `התוכן חורג מהמגבלה עבור: ${overLimit
      .map((key) => PLATFORMS[key].label)
      .join(", ")}`;
  }

  if (state.platforms.instagram && state.mediaItems.length === 0) {
    errors.media = "Instagram מחייב תמונה";
  }

  if (
    state.scheduledAt &&
    new Date(state.scheduledAt).getTime() <= Date.now()
  ) {
    errors.scheduledAt = "לא ניתן לתזמן פוסט לזמן שכבר עבר";
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
}
