import { supabase } from "@/integrations/supabase/client";
import { PUBLIC_STATUSES } from "@/lib/blog";
import type { PostCardData } from "@/components/blog/PostCard";

export const POST_LIST_SELECT =
  "id, slug, title, excerpt, cover_url, cover_alt, published_at, reading_minutes, view_count, like_count, blog_categories(name, slug), blog_authors(name, slug, photo_url)";

interface ListOptions {
  categorySlug?: string;
  tagSlug?: string;
  authorSlug?: string;
  search?: string;
  limit?: number;
  orderBy?: "published_at" | "view_count" | "like_count";
  excludeId?: string;
}

export async function fetchPosts(options: ListOptions = {}): Promise<PostCardData[]> {
  let query = supabase
    .from("blog_posts")
    .select(POST_LIST_SELECT)
    .in("status", PUBLIC_STATUSES)
    .order(options.orderBy ?? "published_at", { ascending: false, nullsFirst: false })
    .limit(options.limit ?? 12);

  if (options.excludeId) query = query.neq("id", options.excludeId);
  if (options.search) {
    // Remove caracteres de sintaxe de filtro para impedir injecção no .or()
    const safe = options.search.replace(/[,()."'\\%*:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
    if (!safe) return [];
    const term = `%${safe}%`;
    query = query.or(`title.ilike.${term},excerpt.ilike.${term},subtitle.ilike.${term}`);
  }
  if (options.categorySlug) {
    const { data: cat } = await supabase.from("blog_categories").select("id").eq("slug", options.categorySlug).maybeSingle();
    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  }
  if (options.authorSlug) {
    const { data: author } = await supabase.from("blog_authors").select("id").eq("slug", options.authorSlug).maybeSingle();
    if (!author) return [];
    query = query.eq("author_id", author.id);
  }
  if (options.tagSlug) {
    const { data: tag } = await supabase.from("blog_tags").select("id").eq("slug", options.tagSlug).maybeSingle();
    if (!tag) return [];
    const { data: links } = await supabase.from("blog_post_tags").select("post_id").eq("tag_id", tag.id);
    const ids = (links ?? []).map((l) => l.post_id);
    if (ids.length === 0) return [];
    query = query.in("id", ids);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as PostCardData[];
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from("blog_categories")
    .select("id, name, slug, description, sort_order")
    .order("sort_order");
  if (error) throw error;
  return data;
}
