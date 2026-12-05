import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/blog";

const BlogAuthors = () => {
  const { data: authors = [], isLoading } = useQuery({
    queryKey: ["blog-authors", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_authors")
        .select("id, name, slug, photo_url, bio, topic_area, joined_at")
        .eq("visible", true)
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  return (
    <Layout>
      <PageSEO
        title="Autores do CFA Blog — Vozes da cidadania fiscal"
        description="Conheça os autores e convidados que escrevem no CFA Blog sobre educação fiscal, fiscalidade e cidadania em Angola."
        path="/blog/autores"
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>Autores</span>
        </nav>
        <h1 className="font-heading mt-4 text-3xl font-bold text-foreground md:text-4xl">Autores CFA</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Profissionais, formadores e convidados que colocam o conhecimento fiscal ao serviço da cidadania angolana.
        </p>
        <p className="mt-4">
          <Link to="/blog/honras" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">
            <Award size={15} /> Honras históricas da CFA
          </Link>
        </p>

        <div className="mt-10">
          {isLoading ? (
            <p className="text-muted-foreground">A carregar autores…</p>
          ) : authors.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Os perfis editoriais estão a ser preparados.
            </p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {authors.map((a) => (
                <li key={a.id} className="rounded-2xl border border-border bg-card p-5 text-center transition-colors hover:border-primary/50">
                  <Link to={`/blog/autores/${a.slug}`} className="block">
                    {a.photo_url ? (
                      <img
                        src={a.photo_url}
                        alt={`Fotografia de ${a.name}`}
                        loading="lazy"
                        className="mx-auto h-24 w-24 rounded-full border-2 border-primary/25 object-cover"
                      />
                    ) : (
                      <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 font-heading text-3xl font-bold text-primary">
                        {a.name.charAt(0)}
                      </span>
                    )}
                    <h2 className="font-heading mt-4 text-lg font-bold text-foreground">{a.name}</h2>
                  </Link>
                  <p className="text-sm font-semibold text-primary">Autor CFA</p>
                  {a.topic_area ? <p className="text-sm text-muted-foreground">{a.topic_area}</p> : null}
                  {a.bio ? <p className="mt-3 line-clamp-3 text-sm text-foreground/80">{a.bio}</p> : null}
                  {a.joined_at ? <p className="mt-3 text-xs text-muted-foreground">Desde {formatDate(a.joined_at)}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>
    </Layout>
  );
};

export default BlogAuthors;
