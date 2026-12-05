import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, LogOut, Rss, Search, TrendingUp } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostCard from "@/components/blog/PostCard";
import TaxQuestCta from "@/components/blog/TaxQuestCta";
import BlogHeroVideos from "@/components/blog/BlogHeroVideos";
import { fetchCategories, fetchPosts } from "@/lib/blogQueries";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const RSS_URL = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/blog-rss`;
const Blog = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [term, setTerm] = useState("");

  const { data: posts = [], isLoading } = useQuery({ queryKey: ["blog-posts", "recent"], queryFn: () => fetchPosts({ limit: 13 }) });
  const { data: categories = [] } = useQuery({ queryKey: ["blog-categories"], queryFn: fetchCategories });
  const { data: mostRead = [] } = useQuery({
    queryKey: ["blog-posts", "most-read"],
    queryFn: () => fetchPosts({ limit: 5, orderBy: "view_count" }),
  });
  const { data: authors = [] } = useQuery({
    queryKey: ["blog-authors", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_authors")
        .select("id, name, slug, photo_url, topic_area")
        .eq("visible", true)
        .order("created_at")
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

  const [featured, ...rest] = posts;

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (term.trim()) navigate(`/blog/pesquisa?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <Layout>
      <PageSEO
        title="CFA Blog — Educação Fiscal e Cidadania Fiscal em Angola"
        description="Artigos da CFA — Cidadania Fiscal em Acção sobre educação fiscal, fiscalidade, IVA, IRT, contabilidade, educação financeira e legislação em Angola."
        path="/blog"
      />

      <BlogHeroVideos>
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">CFA Blog</p>
          <h1 className="font-heading mt-2 text-3xl font-bold text-primary-foreground md:text-5xl">
            Centro editorial de educação e cidadania fiscal
          </h1>
          <p className="mt-4 text-primary-foreground/80">
            Conhecimento acessível sobre impostos, fiscalidade, contabilidade e cidadania para jovens, famílias e empresas
            angolanas.
          </p>

          <form onSubmit={onSearch} className="mx-auto mt-6 flex max-w-md items-center gap-2" role="search">
            <label htmlFor="blog-search" className="sr-only">
              Pesquisar artigos
            </label>
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="blog-search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Pesquisar por IVA, NIF, AGT…"
                className="w-full rounded-full border border-border bg-background py-2.5 pl-9 pr-4 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <button type="submit" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
              Pesquisar
            </button>
          </form>
        </header>
      </BlogHeroVideos>

      <Section>
        {user ? (
          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
            <span className="text-muted-foreground">Sessão iniciada:</span>
            <span className="font-medium text-foreground">{user.email}</span>
            <Link to="/blog/guardados" className="ml-auto text-primary hover:underline">
              Artigos guardados
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1.5 text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              <LogOut size={14} /> Sair
            </button>
          </div>
        ) : null}



        {categories.length > 0 ? (
          <nav aria-label="Categorias do blog" className="mt-10 -mx-4 overflow-x-auto px-4">
            <ul className="flex w-max gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/blog/categoria/${c.slug}`}
                    className="inline-block whitespace-nowrap rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {isLoading ? (
          <p className="mt-12 text-center text-muted-foreground">A carregar artigos…</p>
        ) : posts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border p-10 text-center">
            <h2 className="font-heading text-xl font-bold text-foreground">Primeiros artigos a caminho</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A equipa editorial da CFA está a preparar os primeiros conteúdos do blog.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-10">
              <PostCard post={featured} featured />
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground">Artigos recentes</h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {rest.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              </div>

              <aside className="space-y-8">
                {mostRead.length > 0 ? (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <h2 className="font-heading flex items-center gap-2 text-lg font-bold text-foreground">
                      <TrendingUp size={18} className="text-primary" /> Mais lidos
                    </h2>
                    <ol className="mt-4 space-y-3">
                      {mostRead.map((p, i) => (
                        <li key={p.id} className="flex gap-3 text-sm">
                          <span className="font-heading text-lg font-bold text-primary/50">{i + 1}</span>
                          <Link to={`/blog/${p.slug}`} className="text-foreground hover:text-primary">
                            {p.title}
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {authors.length > 0 ? (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <h2 className="font-heading flex items-center gap-2 text-lg font-bold text-foreground">
                      <Award size={18} className="text-accent" /> Autores em destaque
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {authors.map((a) => (
                        <li key={a.id}>
                          <Link to={`/blog/autores/${a.slug}`} className="flex items-center gap-3 text-sm hover:text-primary">
                            {a.photo_url ? (
                              <img src={a.photo_url} alt="" loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                            ) : (
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {a.name.charAt(0)}
                              </span>
                            )}
                            <span>
                              <span className="block font-medium text-foreground">{a.name}</span>
                              {a.topic_area ? <span className="block text-xs text-muted-foreground">{a.topic_area}</span> : null}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/blog/autores"
                      className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4"
                    >
                      Ver todos os autores
                    </Link>
                  </div>
                ) : null}

                <TaxQuestCta compact />

                <div className="rounded-2xl border border-border bg-card p-5 text-sm">
                  <h2 className="font-heading flex items-center gap-2 text-lg font-bold text-foreground">
                    <Rss size={18} className="text-primary" /> Acompanhar
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    Subscreva o nosso feed para receber novos artigos no seu leitor de notícias.
                  </p>
                  <a href={RSS_URL} target="_blank" rel="noopener noreferrer alternate" type="application/rss+xml" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">
                    Feed RSS
                  </a>
                </div>
              </aside>
            </div>
          </>
        )}
      </Section>
    </Layout>
  );
};

export default Blog;
