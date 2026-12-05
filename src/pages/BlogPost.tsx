import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Calendar, ChevronRight, Clock, Eye, RefreshCw } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import BlockRenderer from "@/components/blog/BlockRenderer";
import TableOfContents from "@/components/blog/TableOfContents";
import ReadingProgress from "@/components/blog/ReadingProgress";
import PostActions from "@/components/blog/PostActions";
import Comments from "@/components/blog/Comments";
import AuthorCard, { type BadgeData } from "@/components/blog/AuthorCard";
import PostCard from "@/components/blog/PostCard";
import TaxQuestCta from "@/components/blog/TaxQuestCta";
import NotFound from "@/pages/NotFound";
import { fetchPosts } from "@/lib/blogQueries";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, headings, parseContent, postUrl, PUBLIC_STATUSES, trackPostView } from "@/lib/blog";

const BlogPost = () => {
  const { slug = "" } = useParams();

  const { data: post, isLoading } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select(
          "id, slug, title, subtitle, excerpt, content, cover_url, cover_alt, published_at, content_updated_at, reading_minutes, view_count, like_count, seo_title, seo_description, og_image_url, canonical_url, status, blog_categories(name, slug), blog_authors(id, name, slug, photo_url, bio, topic_area, joined_at, professional_links)",
        )
        .eq("slug", slug)
        .in("status", PUBLIC_STATUSES)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const authorId = post?.blog_authors?.id;

  const { data: badges = [] } = useQuery({
    queryKey: ["blog-author-badges", authorId],
    enabled: !!authorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_author_badges")
        .select("id, awarded_at, reason, blog_badges(name, badge_type, description)")
        .eq("author_id", authorId!);
      if (error) throw error;
      return data as unknown as BadgeData[];
    },
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["blog-post-tags", post?.id],
    enabled: !!post?.id,
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_post_tags").select("blog_tags(name, slug)").eq("post_id", post!.id);
      if (error) throw error;
      return (data ?? []).map((r) => r.blog_tags).filter((t): t is { name: string; slug: string } => !!t);
    },
  });

  const { data: related = [] } = useQuery({
    queryKey: ["blog-related", post?.id, post?.blog_categories?.slug],
    enabled: !!post?.id,
    queryFn: () => fetchPosts({ limit: 3, excludeId: post!.id, categorySlug: post!.blog_categories?.slug }),
  });

  useEffect(() => {
    if (post?.id) trackPostView(post.id);
  }, [post?.id]);

  if (isLoading) {
    return (
      <Layout>
        <Section>
          <p className="text-center text-muted-foreground">A carregar artigo…</p>
        </Section>
      </Layout>
    );
  }

  if (!post) return <NotFound />;

  const content = parseContent(post.content);
  const toc = headings(content);
  const author = post.blog_authors;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seo_description ?? post.excerpt ?? undefined,
    image: post.og_image_url ?? post.cover_url ?? undefined,
    datePublished: post.published_at ?? undefined,
    dateModified: post.content_updated_at ?? post.published_at ?? undefined,
    inLanguage: "pt-AO",
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl(post.slug) },
    author: author ? { "@type": "Person", name: author.name } : { "@type": "Organization", name: "CFA — Cidadania Fiscal em Acção" },
    publisher: {
      "@type": "Organization",
      name: "CFA — Cidadania Fiscal em Acção",
      logo: { "@type": "ImageObject", url: "https://cfaangola.org/images/cfa-logo.png" },
    },
  };

  return (
    <Layout>
      <PageSEO
        title={post.seo_title ?? `${post.title} | CFA Blog`}
        description={post.seo_description ?? post.excerpt ?? post.title}
        path={`/blog/${post.slug}`}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      </Helmet>
      <ReadingProgress />

      <Section>
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Trilho de navegação" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">
              Início
            </Link>
            <ChevronRight size={12} />
            <Link to="/blog" className="hover:text-primary">
              Blog
            </Link>
            {post.blog_categories ? (
              <>
                <ChevronRight size={12} />
                <Link to={`/blog/categoria/${post.blog_categories.slug}`} className="hover:text-primary">
                  {post.blog_categories.name}
                </Link>
              </>
            ) : null}
          </nav>

          <header className="mt-5">
            {post.blog_categories ? (
              <Link
                to={`/blog/categoria/${post.blog_categories.slug}`}
                className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary"
              >
                {post.blog_categories.name}
              </Link>
            ) : null}
            <h1 className="font-heading mt-3 text-3xl font-bold leading-tight text-foreground md:text-4xl">{post.title}</h1>
            {post.subtitle ? <p className="mt-3 text-lg text-muted-foreground">{post.subtitle}</p> : null}

            {author ? (
              <div className="mt-8 flex flex-col items-center text-center">
                {author.photo_url ? (
                  <img
                    src={author.photo_url}
                    alt={`Fotografia de ${author.name}`}
                    className="h-20 w-20 rounded-full border-2 border-primary/30 object-cover"
                  />
                ) : (
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-bold text-primary">
                    {author.name.charAt(0)}
                  </span>
                )}
                <Link to={`/blog/autores/${author.slug}`} className="font-heading mt-3 text-lg font-bold text-foreground hover:text-primary">
                  {author.name}
                </Link>
                <span className="text-sm font-semibold text-primary">Autor CFA</span>
                {author.topic_area ? <span className="text-sm text-muted-foreground">{author.topic_area}</span> : null}
              </div>
            ) : null}

            <dl className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Calendar size={13} />
                <dt className="sr-only">Publicado</dt>
                <dd>{formatDate(post.published_at)}</dd>
              </div>
              {post.content_updated_at ? (
                <div className="flex items-center gap-1.5">
                  <RefreshCw size={13} />
                  <dt className="sr-only">Actualizado</dt>
                  <dd>Actualizado a {formatDate(post.content_updated_at)}</dd>
                </div>
              ) : null}
              <div className="flex items-center gap-1.5">
                <Clock size={13} />
                <dt className="sr-only">Tempo de leitura</dt>
                <dd>{post.reading_minutes} min de leitura</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <Eye size={13} />
                <dt className="sr-only">Visualizações</dt>
                <dd>{post.view_count}</dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-center">
              <PostActions postId={post.id} slug={post.slug} title={post.title} likeCount={post.like_count} />
            </div>
          </header>

          {post.cover_url ? (
            <figure className="mt-8">
              <img
                src={post.cover_url}
                alt={post.cover_alt ?? post.title}
                className="w-full rounded-2xl border border-border object-cover"
              />
            </figure>
          ) : null}

          {toc.length >= 3 ? <TableOfContents content={content} /> : null}

          <div className="mt-8">
            <BlockRenderer content={content} />
          </div>

          {tags.length > 0 ? (
            <ul className="mt-10 flex flex-wrap gap-2">
              {tags.map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/blog/tag/${t.slug}`}
                    className="inline-block rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    #{t.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-10 flex flex-wrap justify-center">
            <PostActions postId={post.id} slug={post.slug} title={post.title} likeCount={post.like_count} />
          </div>

          {author ? <AuthorCard author={author} badges={badges} /> : null}

          <div className="mt-12">
            <TaxQuestCta />
          </div>

          <Comments postId={post.id} />

          {related.length > 0 ? (
            <section className="mt-14" aria-labelledby="relacionados">
              <h2 id="relacionados" className="font-heading text-2xl font-bold text-foreground">
                Artigos relacionados
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {related.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </Section>
    </Layout>
  );
};

export default BlogPost;
