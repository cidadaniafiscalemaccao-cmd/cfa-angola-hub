import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import { supabase } from "@/integrations/supabase/client";

const BlogHonours = () => {
  const { data: honours = [], isLoading } = useQuery({
    queryKey: ["blog-honours"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_honours")
        .select("id, title, person_name, period, narrative, image_url, sort_order, blog_authors(name, slug)")
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <Layout>
      <PageSEO
        title="Honras Históricas — Memória editorial da CFA"
        description="Arquivo das pessoas e contribuições que marcaram a história editorial da CFA — Cidadania Fiscal em Acção."
        path="/blog/honras"
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>Honras Históricas</span>
        </nav>
        <h1 className="font-heading mt-4 flex items-center gap-3 text-3xl font-bold text-foreground md:text-4xl">
          <Award className="text-accent" /> Honras Históricas
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Registo permanente das pessoas e contribuições que ajudaram a construir o percurso editorial da CFA.
        </p>

        <div className="mt-10">
          {isLoading ? (
            <p className="text-muted-foreground">A carregar registos…</p>
          ) : honours.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              As primeiras honras históricas serão registadas em breve.
            </p>
          ) : (
            <ol className="relative space-y-8 border-l border-border pl-6">
              {honours.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[31px] top-2 h-3 w-3 rounded-full bg-accent" aria-hidden="true" />
                  <article className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {h.image_url ? (
                        <img
                          src={h.image_url}
                          alt={h.person_name ?? h.title}
                          loading="lazy"
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />
                      ) : null}
                      <div>
                        <h2 className="font-heading text-xl font-bold text-foreground">{h.title}</h2>
                        <p className="text-sm font-semibold text-primary">
                          {h.blog_authors ? (
                            <Link to={`/blog/autores/${h.blog_authors.slug}`} className="underline underline-offset-4">
                              {h.blog_authors.name}
                            </Link>
                          ) : (
                            h.person_name
                          )}
                          {h.period ? <span className="ml-2 font-normal text-muted-foreground">{h.period}</span> : null}
                        </p>
                        {h.narrative ? <p className="mt-3 text-sm leading-7 text-foreground/85">{h.narrative}</p> : null}
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Section>
    </Layout>
  );
};

export default BlogHonours;
