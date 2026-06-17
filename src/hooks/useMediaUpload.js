import { useCallback, useState } from "react";
import { supabase, MEDIA_BUCKET } from "../lib/supabaseClient.js";

const initialState = { uploadStatus: "idle", error: null, warning: null };

const typeOf = (file) => (file.type.startsWith("video") ? "video" : "image");

// Instagram feed posts accept aspect ratios between 4:5 (0.8, portrait) and
// 1.91:1 (landscape). Images outside this range get padded to a 1:1 square so
// the whole image is preserved (no crop) and the result is always in range.
const FEED_MIN = 0.8;
const FEED_MAX = 1.91;
const inFeedRange = (ratio) => ratio >= FEED_MIN && ratio <= FEED_MAX;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("could not load image"));
    };
    img.src = objectUrl;
  });
}

// Returns a JPEG blob padded to a centered square when the image is out of
// Instagram's feed range, or null when the image is already in range.
async function squareIfNeeded(file) {
  const img = await loadImage(file);
  const { naturalWidth: w, naturalHeight: h } = img;
  if (!w || !h || inFeedRange(w / h)) return null;

  const size = Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#000"; // letterbox background
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2);

  return await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("padding failed"))), "image/jpeg", 0.9),
  );
}

// Buffer's API rejects a video with "Picture parameter passed without thumbnail
// parameter" unless a poster image accompanies it. We grab the first frame of
// the (still-local) video file via canvas and return it as a JPEG blob, along
// with the video's intrinsic dimensions (used to sanity-check the ratio).
function generateVideoThumbnail(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    const objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;

    const cleanup = () => URL.revokeObjectURL(objectUrl);

    video.onloadeddata = () => {
      video.currentTime = Math.min(0.1, video.duration || 0.1); // skip black frame 0
    };
    video.onseeked = () => {
      const width = video.videoWidth;
      const height = video.videoHeight;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(video, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          cleanup();
          blob ? resolve({ blob, width, height }) : reject(new Error("thumbnail generation failed"));
        },
        "image/jpeg",
        0.8,
      );
    };
    video.onerror = () => {
      cleanup();
      reject(new Error("could not load video for thumbnail"));
    };
  });
}

async function uploadToBucket(blob, path, contentType) {
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, blob, { cacheControl: "3600", upsert: false, contentType });
  if (error) return { error };
  return { url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl };
}

export function useMediaUpload(dispatch) {
  const [state, setState] = useState(initialState);

  // Uploads one or more files in sequence, appending each successful upload to
  // the publisher's mediaItems via ADD_MEDIA. The gallery's source of truth is
  // state.mediaItems; this hook only tracks the transient upload status.
  const upload = useCallback(
    async (files) => {
      const list = Array.from(files ?? []).filter(Boolean);
      if (list.length === 0) return;

      setState({ uploadStatus: "uploading", error: null, warning: null });
      let warning = null;

      for (const file of list) {
        const mediaType = typeOf(file);

        // Image: pad to square if its ratio is outside Instagram's feed range.
        let payloadFile = file;
        let ext = file.name.split(".").pop();
        let contentType = file.type;
        if (mediaType === "image") {
          try {
            const squared = await squareIfNeeded(file);
            if (squared) {
              payloadFile = squared;
              ext = "jpg";
              contentType = "image/jpeg";
            }
          } catch {
            /* non-fatal: upload the original image as-is */
          }
        }

        const { url, error: uploadError } = await uploadToBucket(
          payloadFile,
          `${crypto.randomUUID()}.${ext}`,
          contentType,
        );
        if (uploadError) {
          setState({ uploadStatus: "error", error: uploadError.message, warning });
          return;
        }

        // Videos need a poster image so Buffer/Instagram can publish them. We
        // can't re-encode video in the browser, so if the ratio is unsupported
        // we surface a non-blocking warning instead.
        let thumbnail = null;
        if (mediaType === "video") {
          try {
            const { blob, width, height } = await generateVideoThumbnail(file);
            const res = await uploadToBucket(blob, `${crypto.randomUUID()}.jpg`, "image/jpeg");
            if (!res.error) thumbnail = res.url;
            const ratio = width && height ? width / height : 1;
            if (ratio < 0.5 || ratio > FEED_MAX) {
              warning =
                "יחס הסרטון עשוי להידחות באינסטגרם (נתמך 9:16 ל-Reel או 4:5–1.91:1 לפיד).";
            }
          } catch {
            /* non-fatal: fall through without a thumbnail */
          }
        }

        dispatch({ type: "ADD_MEDIA", url, mediaType, thumbnail });
      }

      setState({ uploadStatus: "done", error: null, warning });
    },
    [dispatch],
  );

  const clear = useCallback(() => {
    setState(initialState);
    dispatch({ type: "CLEAR_MEDIA" });
  }, [dispatch]);

  return { ...state, upload, clear };
}
