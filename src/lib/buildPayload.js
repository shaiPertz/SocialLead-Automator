export function buildPayload(state, userId) {
  return {
    content: state.content,
    media: state.mediaUrl ? { url: state.mediaUrl, type: "image" } : { url: null, type: null },
    platforms: { ...state.platforms },
    schedule: {
      scheduledAt: state.scheduledAt,
      isScheduled: Boolean(state.scheduledAt),
    },
    metadata: {
      userId,
      timestamp: new Date().toISOString(),
      source: "omnichannel-publisher-web",
      appVersion: "1.0.0",
    },
  };
}
