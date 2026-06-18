// Builds the standardized JSON sent to the Make.com webhook. `identity` carries
// the user id + email (email lets the Make scenario send the success email).
export function buildPayload(state, { userId, userEmail } = {}, { action = "create", postId = null } = {}) {
  // Buffer's `media.picture` ALWAYS requires `media.thumbnail` — for images too
  // (else "400: Picture parameter passed without thumbnail parameter"). So every
  // item carries a non-null thumbnail: the generated poster for video, otherwise
  // the image URL itself.
  const items = (state.mediaItems ?? []).map((it) => ({
    url: it.url,
    type: it.type,
    thumbnail: it.thumbnail ?? it.url,
  }));
  const first = items[0];
  return {
    action,
    postId,
    content: state.content,
    // `url`/`type`/`thumbnail` mirror the first item (back-compat with the
    // single-media Make→Buffer mapping); `items` is the full ordered carousel.
    media: {
      url: first?.url ?? null,
      type: first?.type ?? null,
      thumbnail: first?.thumbnail ?? null,
      items,
    },
    platforms: { ...state.platforms },
    schedule: {
      scheduledAt: state.scheduledAt,
      isScheduled: Boolean(state.scheduledAt),
    },
    metadata: {
      userId,
      userEmail,
      timestamp: new Date().toISOString(),
      source: "omnichannel-publisher-web",
      appVersion: "1.0.0",
    },
  };
}
