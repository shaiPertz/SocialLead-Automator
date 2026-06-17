import { PLATFORMS, PLATFORM_KEYS } from "../../lib/platformConfig.js";

// Multi-select toggle per platform. Clicking a button toggles its flag AND
// sets it as the active preview tab (per product decision).
export default function PlatformSelector({ platforms, previewPlatform, dispatch }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {PLATFORM_KEYS.map((key) => {
        const active = platforms[key];
        const isPreview = previewPlatform === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => dispatch({ type: "TOGGLE_PLATFORM", key })}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
              active
                ? "border-transparent text-white"
                : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
            } ${isPreview && active ? "ring-2 ring-white/30" : ""}`}
            style={
              active
                ? { background: "linear-gradient(135deg, rgba(99,102,241,0.55), rgba(168,85,247,0.4))" }
                : undefined
            }
          >
            {PLATFORMS[key].label}
          </button>
        );
      })}
    </div>
  );
}
