import { PLATFORMS } from "../../lib/platformConfig.js";

export default function CharCounter({ content, previewPlatform }) {
  const limit = PLATFORMS[previewPlatform].limit;
  const count = content.length;
  const over = count > limit;

  return (
    <div
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 12,
        letterSpacing: 0.5,
        color: over ? "#fb7185" : "#9ca3af",
      }}
    >
      {count} / {limit}
    </div>
  );
}
