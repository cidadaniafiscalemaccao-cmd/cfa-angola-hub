import { Link } from "react-router-dom";
import { Clock, Eye, Heart } from "lucide-react";
import { formatDate, postPath } from "@/lib/blog";

export interface PostCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  published_at: string | null;
  reading_minutes: number;
  view_count: number;
  like_count: number;
  blog_categories?: { name: string; slug: string } | null;
  blog_authors?: { name: string; slug: string; photo_url: string | null } | null;
}

const PostCard = ({ post, featured = false }: { post: PostCardData; featured?: boolean }) => (
  <article
    className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/50 hover:shadow-lg ${
      featured ? "md:flex-row" : ""
    }`}
  >
    <Link to={postPath(post.slug)} className={featured ? "md:w-1/2" : ""} aria-label={post.title}>
      <div className={`overflow-hidden bg-muted ${featured ? "aspect-[16/10] h-full" : "aspect-[16/9]"}`}>
        {post.cover_url ? (
          <img
            src={post.cover_url}
            alt={post.cover_alt ?? post.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10" />
        )}
      </div>
    </Link>

    <div className={`flex flex-1 flex-col p-5 ${featured ? "md:justify-center md:p-8" : ""}`}>
      {post.blog_categories ? (
        <Link
          to={`/blog/categoria/${post.blog_categories.slug}`}
          className="mb-2 self-start rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
        >
          {post.blog_categories.name}
        </Link>
      ) : null}

      <h3 className={`font-heading font-bold leading-snug text-foreground ${featured ? "text-2xl md:text-3xl" : "text-lg"}`}>
        <Link to={postPath(post.slug)} className="hover:text-primary">
          {post.title}
        </Link>
      </h3>

      {post.excerpt ? (
        <p className={`mt-2 text-muted-foreground ${featured ? "text-base line-clamp-3" : "text-sm line-clamp-2"}`}>
          {post.excerpt}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        {post.blog_authors ? (
          <span className="flex items-center gap-2">
            {post.blog_authors.photo_url ? (
              <img
                src={post.blog_authors.photo_url}
                alt=""
                loading="lazy"
                className="h-6 w-6 rounded-full object-cover"
              />
            ) : null}
            <span className="font-medium text-foreground/80">{post.blog_authors.name}</span>
          </span>
        ) : null}
        <span>{formatDate(post.published_at)}</span>
        <span className="flex items-center gap-1">
          <Clock size={13} /> {post.reading_minutes} min
        </span>
        <span className="flex items-center gap-1">
          <Eye size={13} /> {post.view_count}
        </span>
        <span className="flex items-center gap-1">
          <Heart size={13} /> {post.like_count}
        </span>
      </div>
    </div>
  </article>
);

export default PostCard;
