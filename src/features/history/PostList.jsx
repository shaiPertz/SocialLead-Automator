import PostCard from "./PostCard.jsx";

export default function PostList({ posts, onEdit, onDelete, readOnly = false }) {
  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onEdit={onEdit}
          onDelete={onDelete}
          readOnly={readOnly}
        />
      ))}
    </div>
  );
}
