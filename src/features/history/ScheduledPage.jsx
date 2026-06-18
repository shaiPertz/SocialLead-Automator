import { useState } from "react";
import AuroraBackground from "../../components/ui/AuroraBackground.jsx";
import AppHeader from "../../components/layout/AppHeader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../hooks/useToast.js";
import { usePostHistory } from "./usePostHistory.js";
import PostList from "./PostList.jsx";
import EditPostModal from "./EditPostModal.jsx";

// Scheduled posts — editable/deletable. These haven't reached Buffer yet, so
// edit/delete are pure DB operations (a deleted scheduled post never publishes).
export default function ScheduledPage() {
  const { posts, loading, error, savePost, removePost } = usePostHistory(["scheduled", "sending"]);
  const toast = useToast();
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDeleteConfirm() {
    setDeleting(true);
    try {
      await removePost(deletingPost);
      toast.success("הפוסט המתוזמן נמחק");
      setDeletingPost(null);
    } catch (err) {
      toast.error(err.message ?? "מחיקת הפוסט נכשלה");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden px-6 py-10 md:px-12">
      <AuroraBackground />
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <AppHeader />

        <div className="mx-auto max-w-[920px]">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-50">פוסטים מתוזמנים</h1>
            <p className="mt-1 text-sm text-slate-400">
              פוסטים שעדיין לא נשלחו. ניתן לערוך או למחוק לפני שמגיע זמנם — השינוי נשמר בדאטה בייס בלבד.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Spinner className="h-8 w-8 text-indigo-brand" />
            </div>
          ) : error ? (
            <div className="glass-card p-8 text-center text-sm text-rose-300">{error}</div>
          ) : posts.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <div className="text-base font-semibold text-slate-200">אין פוסטים מתוזמנים</div>
              <p className="mt-1 text-sm text-slate-500">פוסט שתתזמן לעתיד יופיע כאן וניתן יהיה לערוך או לבטל אותו.</p>
            </div>
          ) : (
            <PostList posts={posts} onEdit={setEditingPost} onDelete={setDeletingPost} />
          )}
        </div>
      </div>

      {editingPost && (
        <EditPostModal
          key={editingPost.id}
          post={editingPost}
          onSave={savePost}
          onClose={() => setEditingPost(null)}
        />
      )}

      {deletingPost && (
        <ConfirmDialog
          title="מחיקת פוסט מתוזמן"
          message="הפוסט יימחק ולא יישלח. לא ניתן לשחזר."
          confirmLabel="מחק"
          loading={deleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => !deleting && setDeletingPost(null)}
        />
      )}
    </div>
  );
}
