import { useCallback, useEffect, useReducer } from "react";
import { listPosts, updateScheduledPost, deleteScheduledPost } from "../../lib/posts.js";

const initialState = { posts: [], loading: true, error: null };

function reducer(state, action) {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, loading: true, error: null };
    case "FETCH_SUCCESS":
      return { posts: action.posts, loading: false, error: null };
    case "FETCH_ERROR":
      return { ...state, loading: false, error: action.error };
    case "UPSERT_POST":
      return {
        ...state,
        posts: state.posts.map((p) => (p.id === action.post.id ? action.post : p)),
      };
    case "REMOVE_POST":
      return { ...state, posts: state.posts.filter((p) => p.id !== action.id) };
    default:
      return state;
  }
}

// Lists posts filtered by status. savePost/removePost are pure DB operations
// (used by the Scheduled page — only scheduled posts are editable/deletable).
export function usePostHistory(statuses) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const statusKey = statuses?.join(",") ?? "";

  const refresh = useCallback(async () => {
    dispatch({ type: "FETCH_START" });
    try {
      const posts = await listPosts(statusKey ? statusKey.split(",") : undefined);
      dispatch({ type: "FETCH_SUCCESS", posts });
    } catch (err) {
      dispatch({ type: "FETCH_ERROR", error: err.message ?? "טעינת הפוסטים נכשלה" });
    }
  }, [statusKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const savePost = useCallback(async (id, postState) => {
    const updated = await updateScheduledPost(id, postState);
    dispatch({ type: "UPSERT_POST", post: updated });
    return updated;
  }, []);

  const removePost = useCallback(async (post) => {
    await deleteScheduledPost(post);
    dispatch({ type: "REMOVE_POST", id: post.id });
  }, []);

  return { ...state, refresh, savePost, removePost };
}
