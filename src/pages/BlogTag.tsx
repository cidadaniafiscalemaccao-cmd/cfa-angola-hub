import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostGrid from "@/components/blog/PostGrid";
import { fetchPosts } from "@/lib/blogQueries";
import { supabase } from "@/integrations/supabase/client";

const BlogTag = () => {
  const { slug = "" } = useParams();
  const { data: tag } = useQuery({
    queryKey: ["blog-tag", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_tags").select("name, slug").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-posts", "tag", slug],
    queryFn: () => fetchPosts({ tagSlug: slug, limit: 48 }),
  });

  const name = tag?.name ?? slug;

  return (
    <Layout>
      <PageSEO
        title={`${name} — Artigos CFA sobre ${name} em Angola`}
        description={`Todos os artigos da CFA — Cidadania Fiscal em Acção marcados com ${name}.`}
        path={`/blog/tag/${slug}`}
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>#{name}</span>
        </nav>
        <h1 className="font-heading mt-4 text-3xl font-bold text-foreground md:text-4xl">#{name}</h1>
        <div className="mt-10">
          <PostGrid posts={posts} loading={isLoading} emptyText="Ainda não há artigos com esta etiqueta." />
        </div>
      </Section>
    </Layout>
  );
};

export default BlogTag;
