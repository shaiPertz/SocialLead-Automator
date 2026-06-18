// Single source of truth for target platforms. Adding a new platform later
// means adding one entry here — no other file needs to change its shape.
export const PLATFORMS = {
  instagram: {
    key: "instagram",
    label: "Instagram",
    limit: 2200,
    requiresMedia: true,
    color: "#e1306c",
  },
  twitter: {
    key: "twitter",
    label: "X (Twitter)",
    limit: 280,
    requiresMedia: false,
    color: "#1d9bf0",
  },
  linkedin: {
    key: "linkedin",
    label: "LinkedIn",
    limit: 3000,
    requiresMedia: false,
    color: "#0a66c2",
  },
};

// Max media items (images + videos) per post — Instagram carousel cap we apply.
export const MAX_MEDIA_ITEMS = 5;

export const PLATFORM_KEYS = Object.keys(PLATFORMS);

export const DEFAULT_PLATFORM_FLAGS = PLATFORM_KEYS.reduce((acc, key) => {
  acc[key] = false;
  return acc;
}, {});
