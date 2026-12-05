import PostCard, { type PostCardData } from "@/components/blog/PostCard";

interface Props {
  posts: PostCardData[];
  loading?: boolean;
  emptyText?: string;
}

const PostGrid = ({ posts, loading = false, emptyText = "Ainda não existem artigos nesta secção." }: Props) => {
  if (loading) return <p className="text-center text-muted-foreground">A carregar artigos…</p>;
  if (posts.length === 0)
    return <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
};

export default PostGrid;
