import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { slugify } from "@/lib/blog";
import type { Database } from "@/integrations/supabase/types";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";

const AdminBlogTaxonomy = () => {
  const qc = useQueryClient();
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [tagName, setTagName] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-taxonomy-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_categories").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["admin-taxonomy-tags"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_tags").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  const addCategory = async () => {
    if (!catName.trim()) return;
    const { error } = await supabase.from("blog_categories").insert({
      name: catName.trim(),
      slug: slugify(catName),
      description: catDesc || null,
      sort_order: categories.length + 1,
    });
    if (error) {
      toast({ title: "Erro ao criar categoria", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_category_create", "blog_categories", { name: catName });
    setCatName("");
    setCatDesc("");
    qc.invalidateQueries({ queryKey: ["admin-taxonomy-categories"] });
  };

  const addTag = async () => {
    if (!tagName.trim()) return;
    const { error } = await supabase.from("blog_tags").insert({ name: tagName.trim(), slug: slugify(tagName) });
    if (error) {
      toast({ title: "Erro ao criar tag", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_tag_create", "blog_tags", { name: tagName });
    setTagName("");
    qc.invalidateQueries({ queryKey: ["admin-taxonomy-tags"] });
  };

  const removeRow = async (table: "blog_categories" | "blog_tags", id: string) => {
    if (!window.confirm("Eliminar este registo?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível eliminar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_taxonomy_delete", table, { id });
    qc.invalidateQueries({ queryKey: [table === "blog_categories" ? "admin-taxonomy-categories" : "admin-taxonomy-tags"] });
  };

  const updateCategory = async (
    id: string,
    patch: Pick<Database["public"]["Tables"]["blog_categories"]["Update"], "seo_title" | "seo_description">,
  ) => {
    const { error } = await supabase.from("blog_categories").update(patch).eq("id", id);
    if (error) toast({ title: "Erro ao actualizar", description: error.message, variant: "destructive" });
    else qc.invalidateQueries({ queryKey: ["admin-taxonomy-categories"] });
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-foreground">Categorias e tags</h1>
      <p className="text-sm text-muted-foreground">Organize os temas do blog e as palavras-chave associadas aos artigos.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Categorias</h2>
          <div className="mt-3 space-y-2">
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Nome da categoria" className={input} />
            <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Descrição breve" className={input} />
            <button
              type="button"
              onClick={addCategory}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Plus size={15} /> Adicionar categoria
            </button>
          </div>
          <ul className="mt-5 space-y-3">
            {categories.map((c) => (
              <li key={c.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground">{c.name}</p>
                  <button type="button" onClick={() => removeRow("blog_categories", c.id)} className="text-destructive">
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">/{c.slug}</p>
                <input
                  defaultValue={c.seo_title ?? ""}
                  onBlur={(e) => updateCategory(c.id, { seo_title: e.target.value || null })}
                  placeholder="SEO title da categoria"
                  className={`${input} mt-2`}
                />
                <input
                  defaultValue={c.seo_description ?? ""}
                  onBlur={(e) => updateCategory(c.id, { seo_description: e.target.value || null })}
                  placeholder="Meta description da categoria"
                  className={`${input} mt-2`}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Tags</h2>
          <div className="mt-3 flex gap-2">
            <input value={tagName} onChange={(e) => setTagName(e.target.value)} placeholder="Nova tag" className={input} />
            <button type="button" onClick={addTag} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              <Plus size={15} />
            </button>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2">
            {tags.map((t) => (
              <li key={t.id} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs">
                {t.name}
                <button type="button" onClick={() => removeRow("blog_tags", t.id)} className="text-destructive">
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminLayout>
  );
};

export default AdminBlogTaxonomy;
