import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, ChevronRight } from "lucide-react";
import { SocialIcons } from "@/lib/socialNetworks";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostGrid from "@/components/blog/PostGrid";
import { parseLinks, type BadgeData } from "@/components/blog/AuthorCard";
import NotFound from "@/pages/NotFound";
import { fetchPosts } from "@/lib/blogQueries";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/blog";

const BlogAuthor = () => {
  const { slug = "" } = useParams();

  const { data: author, isLoading } = useQuery({
    queryKey: ["blog-author", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_authors")
        .select("id, name, slug, photo_url, bio, topic_area, joined_at, professional_links")
        .eq("slug", slug)
        .eq("visible", true)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["blog-posts", "author", slug],
    enabled: !!author,
    queryFn: () => fetchPosts({ authorSlug: slug, limit: 48 }),
  });

  const { data: badges = [] } = useQuery({
    queryKey: ["blog-author-badges", author?.id],
    enabled: !!author?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_author_badges")
        .select("id, awarded_at, reason, blog_badges(name, badge_type, description)")
        .eq("author_id", author!.id);
      if (error) throw error;
      return data as unknown as BadgeData[];
    },
  });

  if (isLoading) {
    return (
      <Layout>
        <Section>
          <p className="text-center text-muted-foreground">A carregar perfil…</p>
        </Section>
      </Layout>
    );
  }
  if (!author) return <NotFound />;

  const totals = posts.reduce(
    (acc, p) => ({ views: acc.views + p.view_count, likes: acc.likes + p.like_count }),
    { views: 0, likes: 0 },
  );

  return (
    <Layout>
      <PageSEO
        title={`${author.name} — Autor CFA | Cidadania Fiscal em Acção`}
        description={author.bio ?? `Artigos de ${author.name} no CFA Blog sobre educação fiscal e cidadania em Angola.`}
        path={`/blog/autores/${author.slug}`}
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <Link to="/blog/autores" className="hover:text-primary">
            Autores
          </Link>
          <ChevronRight size={12} />
          <span>{author.name}</span>
        </nav>

        <header className="mt-6 flex flex-col items-center text-center">
          {author.photo_url ? (
            <img
              src={author.photo_url}
              alt={`Fotografia de ${author.name}`}
              className="h-28 w-28 rounded-full border-2 border-primary/30 object-cover"
            />
          ) : (
            <span className="flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 font-heading text-4xl font-bold text-primary">
              {author.name.charAt(0)}
            </span>
          )}
          <h1 className="font-heading mt-5 text-3xl font-bold text-foreground">{author.name}</h1>
          <p className="text-sm font-semibold text-primary">Autor CFA</p>
          {author.topic_area ? <p className="text-sm text-muted-foreground">{author.topic_area}</p> : null}
          {author.joined_at ? <p className="text-xs text-muted-foreground">Autor desde {formatDate(author.joined_at)}</p> : null}
          {author.bio ? <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/85">{author.bio}</p> : null}

          {parseLinks(author.professional_links).length > 0 ? (
            <SocialIcons links={parseLinks(author.professional_links)} className="mt-4 justify-center" />
          ) : null}

          {badges.length > 0 ? (
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {badges.map((b) => (
                <li
                  key={b.id}
                  title={b.reason ?? b.blog_badges?.description ?? undefined}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-foreground"
                >
                  <Award size={13} className="text-accent" />
                  {b.blog_badges?.name}
                </li>
              ))}
            </ul>
          ) : null}

          <dl className="mt-8 grid grid-cols-3 gap-3 sm:gap-6 text-center">
            <div>
              <dd className="font-heading text-2xl font-bold text-foreground">{posts.length}</dd>
              <dt className="text-xs text-muted-foreground">Artigos</dt>
            </div>
            <div>
              <dd className="font-heading text-2xl font-bold text-foreground">{totals.views}</dd>
              <dt className="text-xs text-muted-foreground">Leituras</dt>
            </div>
            <div>
              <dd className="font-heading text-2xl font-bold text-foreground">{totals.likes}</dd>
              <dt className="text-xs text-muted-foreground">Gostos</dt>
            </div>
          </dl>
        </header>

        <h2 className="font-heading mt-14 text-2xl font-bold text-foreground">Publicações</h2>
        <div className="mt-6">
          <PostGrid posts={posts} emptyText="Este autor ainda não tem artigos publicados." />
        </div>
      </Section>
    </Layout>
  );
};

export default BlogAuthor;
