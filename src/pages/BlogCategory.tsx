import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import PostGrid from "@/components/blog/PostGrid";
import { fetchCategories, fetchPosts } from "@/lib/blogQueries";

const BlogCategory = () => {
  const { slug = "" } = useParams();
  const { data: categories = [] } = useQuery({ queryKey: ["blog-categories"], queryFn: fetchCategories });
  const category = categories.find((c) => c.slug === slug);
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-posts", "category", slug],
    queryFn: () => fetchPosts({ categorySlug: slug, limit: 48 }),
  });

  const name = category?.name ?? "Categoria";

  return (
    <Layout>
      <PageSEO
        title={`${name} — CFA Blog | Educação Fiscal em Angola`}
        description={category?.description ?? `Artigos da CFA sobre ${name.toLowerCase()} em Angola.`}
        path={`/blog/categoria/${slug}`}
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>{name}</span>
        </nav>
        <h1 className="font-heading mt-4 text-3xl font-bold text-foreground md:text-4xl">{name}</h1>
        {category?.description ? <p className="mt-3 max-w-2xl text-muted-foreground">{category.description}</p> : null}

        <nav aria-label="Outras categorias" className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/blog/categoria/${c.slug}`}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                c.slug === slug ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:border-primary"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="mt-10">
          <PostGrid posts={posts} loading={isLoading} emptyText="Ainda não há artigos publicados nesta categoria." />
        </div>
      </Section>
    </Layout>
  );
};

export default BlogCategory;
