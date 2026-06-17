import { useMemo, useReducer } from "react";
import { DEFAULT_PLATFORM_FLAGS } from "../lib/platformConfig.js";
import { validatePublisher } from "../lib/validation.js";

const DEFAULT_TEXT =
  "מערכת חדשה באוויר! בנינו ארכיטקטורת Frontend ב-React שמתממשקת ישירות לאוטומציות. הוכחה שפיתוח נכון חוסך שעות של עבודה ידנית 🚀\n#TechLead #Fullstack";

const initialState = {
  content: DEFAULT_TEXT,
  mediaItems: [], // [{ url, type: "image" | "video" }]
  platforms: { ...DEFAULT_PLATFORM_FLAGS, instagram: true },
  previewPlatform: "instagram",
  scheduledAt: null,
  status: "idle", // idle | submitting | success | error
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_CONTENT":
      return { ...state, content: action.text };
    case "TOGGLE_PLATFORM": {
      const next = !state.platforms[action.key];
      return {
        ...state,
        platforms: { ...state.platforms, [action.key]: next },
        previewPlatform: action.key,
      };
    }
    case "SET_PREVIEW_PLATFORM":
      return { ...state, previewPlatform: action.key };
    case "ADD_MEDIA":
      return {
        ...state,
        mediaItems: [
          ...state.mediaItems,
          { url: action.url, type: action.mediaType, thumbnail: action.thumbnail ?? null },
        ],
      };
    case "REMOVE_MEDIA":
      return {
        ...state,
        mediaItems: state.mediaItems.filter((_, i) => i !== action.index),
      };
    case "CLEAR_MEDIA":
      return { ...state, mediaItems: [] };
    case "SET_SCHEDULED_AT":
      return { ...state, scheduledAt: action.value };
    case "SET_STATUS":
      return { ...state, status: action.status };
    case "RESET":
      return { ...initialState, content: "" };
    default:
      return state;
  }
}

export function usePublisher(overrides = {}) {
  const [state, dispatch] = useReducer(reducer, { ...initialState, ...overrides });
  const { errors, isValid } = useMemo(() => validatePublisher(state), [state]);

  return {
    state,
    dispatch,
    errors,
    isValid,
    isSubmitDisabled: !isValid || state.status === "submitting",
  };
}
