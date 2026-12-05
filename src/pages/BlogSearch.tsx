import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Search } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostGrid from "@/components/blog/PostGrid";
import { fetchPosts } from "@/lib/blogQueries";

const BlogSearch = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [term, setTerm] = useState(q);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-search", q],
    enabled: q.length > 1,
    queryFn: () => fetchPosts({ search: q, limit: 48 }),
  });

  return (
    <Layout>
      <PageSEO
        title="Pesquisar artigos — CFA Blog"
        description="Pesquise artigos da CFA sobre educação fiscal, IVA, IRT, NIF, contabilidade e legislação fiscal angolana."
        path="/blog/pesquisa"
        noindex
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>Pesquisa</span>
        </nav>
        <h1 className="font-heading mt-4 text-3xl font-bold text-foreground">Pesquisar no CFA Blog</h1>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setParams(term.trim() ? { q: term.trim() } : {});
          }}
          className="mt-6 flex max-w-lg items-center gap-2"
        >
          <label htmlFor="q" className="sr-only">
            Termo de pesquisa
          </label>
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="q"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="IVA, NIF, AGT, facturação…"
              className="w-full rounded-full border border-border bg-background py-2.5 pl-9 pr-4 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <button type="submit" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            Pesquisar
          </button>
        </form>

        <div className="mt-10">
          {q.length > 1 ? (
            <>
              <p className="mb-6 text-sm text-muted-foreground">
                {posts.length} resultado(s) para <strong className="text-foreground">{q}</strong>
              </p>
              <PostGrid posts={posts} loading={isLoading} emptyText="Nenhum artigo encontrado. Tente outro termo." />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Escreva pelo menos dois caracteres para pesquisar.</p>
          )}
        </div>
      </Section>
    </Layout>
  );
};

export default BlogSearch;
