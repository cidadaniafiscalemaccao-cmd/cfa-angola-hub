import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostGrid from "@/components/blog/PostGrid";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { POST_LIST_SELECT } from "@/lib/blogQueries";
import { PUBLIC_STATUSES } from "@/lib/blog";
import type { PostCardData } from "@/components/blog/PostCard";

const BlogSaved = () => {
  const { user, loading } = useAuth();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-saved", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: saved, error } = await supabase
        .from("blog_saved_posts")
        .select("post_id")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const ids = (saved ?? []).map((s) => s.post_id);
      if (ids.length === 0) return [] as PostCardData[];
      const { data, error: postsError } = await supabase
        .from("blog_posts")
        .select(POST_LIST_SELECT)
        .in("id", ids)
        .in("status", PUBLIC_STATUSES);
      if (postsError) throw postsError;
      return (data ?? []) as unknown as PostCardData[];
    },
  });

  return (
    <Layout>
      <PageSEO
        title="Artigos guardados — CFA Blog"
        description="A sua lista pessoal de artigos guardados do CFA Blog."
        path="/blog/guardados"
        noindex
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>Guardados</span>
        </nav>
        <h1 className="font-heading mt-4 flex items-center gap-3 text-3xl font-bold text-foreground">
          <Bookmark className="text-primary" /> Artigos guardados
        </h1>

        <div className="mt-10">
          {loading ? (
            <p className="text-muted-foreground">A verificar sessão…</p>
          ) : !user ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              <Link to="/blog/entrar" className="font-semibold text-primary underline underline-offset-4">
                Entre na sua conta
              </Link>{" "}
              para ver os artigos que guardou.
            </p>
          ) : (
            <PostGrid posts={posts} loading={isLoading} emptyText="Ainda não guardou nenhum artigo." />
          )}
        </div>
      </Section>
    </Layout>
  );
};

export default BlogSaved;
