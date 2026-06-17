import { useCallback, useState } from "react";
import { supabase, MEDIA_BUCKET } from "../lib/supabaseClient.js";

const initialState = { file: null, uploadStatus: "idle", mediaUrl: null, error: null };

export function useMediaUpload(dispatch) {
  const [state, setState] = useState(initialState);

  const upload = useCallback(
    async (file) => {
      setState({ file, uploadStatus: "uploading", mediaUrl: null, error: null });

      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setState({ file, uploadStatus: "error", mediaUrl: null, error: uploadError.message });
        return;
      }

      const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      const mediaUrl = data.publicUrl;

      setState({ file, uploadStatus: "done", mediaUrl, error: null });
      dispatch({ type: "SET_MEDIA", url: mediaUrl });
    },
    [dispatch],
  );

  const clear = useCallback(() => {
    setState(initialState);
    dispatch({ type: "CLEAR_MEDIA" });
  }, [dispatch]);

  return { ...state, upload, clear };
}
