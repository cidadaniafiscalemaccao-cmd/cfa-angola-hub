import { UPLOAD_RULES } from "@/lib/blogUploadRules";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { slugify, uploadBlogFile } from "@/lib/blog";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

const AdminBlogRecognition = () => {
  const qc = useQueryClient();
  const { user } = useAuth();

  const [badgeName, setBadgeName] = useState("");
  const [badgeDesc, setBadgeDesc] = useState("");
  const [badgeType, setBadgeType] = useState<"historico" | "reconhecimento">("reconhecimento");
  const [badgeCriteria, setBadgeCriteria] = useState("");

  const [awardAuthor, setAwardAuthor] = useState("");
  const [awardBadge, setAwardBadge] = useState("");
  const [awardReason, setAwardReason] = useState("");

  const [honour, setHonour] = useState({ title: "", person_name: "", period: "", narrative: "", image_url: "", author_id: "" });

  const { data: badges = [] } = useQuery({
    queryKey: ["admin-badges"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_badges").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: authors = [] } = useQuery({
    queryKey: ["admin-blog-authors"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_authors").select("id, name").order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: awarded = [] } = useQuery({
    queryKey: ["admin-author-badges"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_author_badges")
        .select("id, reason, awarded_at, blog_authors(name), blog_badges(name)")
        .order("awarded_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: honours = [] } = useQuery({
    queryKey: ["admin-honours"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_honours").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const createBadge = async () => {
    if (!badgeName.trim()) return;
    const { error } = await supabase.from("blog_badges").insert({
      name: badgeName.trim(),
      slug: slugify(badgeName),
      description: badgeDesc || null,
      badge_type: badgeType,
      criteria: badgeCriteria || null,
      sort_order: badges.length + 1,
    });
    if (error) {
      toast({ title: "Erro ao criar distintivo", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_badge_create", "blog_badges", { name: badgeName });
    setBadgeName("");
    setBadgeDesc("");
    setBadgeCriteria("");
    qc.invalidateQueries({ queryKey: ["admin-badges"] });
  };

  const award = async () => {
    if (!awardAuthor || !awardBadge) return;
    const { error } = await supabase.from("blog_author_badges").insert({
      author_id: awardAuthor,
      badge_id: awardBadge,
      reason: awardReason || null,
      awarded_by: user?.id ?? null,
    });
    if (error) {
      toast({ title: "Erro ao atribuir", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_badge_award", "blog_author_badges", { author_id: awardAuthor, badge_id: awardBadge });
    setAwardReason("");
    qc.invalidateQueries({ queryKey: ["admin-author-badges"] });
    toast({ title: "Distintivo atribuído" });
  };

  const createHonour = async () => {
    if (!honour.title.trim()) return;
    const { error } = await supabase.from("blog_honours").insert({
      title: honour.title.trim(),
      person_name: honour.person_name || null,
      period: honour.period || null,
      narrative: honour.narrative || null,
      image_url: honour.image_url || null,
      author_id: honour.author_id || null,
      sort_order: honours.length + 1,
      awarded_by: user?.id ?? null,
    });
    if (error) {
      toast({ title: "Erro ao registar honra", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_honour_create", "blog_honours", { title: honour.title });
    setHonour({ title: "", person_name: "", period: "", narrative: "", image_url: "", author_id: "" });
    qc.invalidateQueries({ queryKey: ["admin-honours"] });
  };

  const removeRow = async (table: "blog_badges" | "blog_author_badges" | "blog_honours", id: string, key: string) => {
    if (!window.confirm("Eliminar este registo?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível eliminar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_recognition_delete", table, { id });
    qc.invalidateQueries({ queryKey: [key] });
  };

  const uploadHonourImage = async (file: File) => {
    try {
      const { url } = await uploadBlogFile(file, "inline");
      setHonour((h) => ({ ...h, image_url: url }));
    } catch (e) {
      toast({ title: "Falha no envio", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-foreground">Reconhecimento e memória histórica</h1>
      <p className="text-sm text-muted-foreground">Distintivos editoriais, atribuições a autores e honras históricas da CFA.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Criar distintivo</h2>
          <div className="mt-3 space-y-2">
            <input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} placeholder="Nome do distintivo" className={input} />
            <input value={badgeDesc} onChange={(e) => setBadgeDesc(e.target.value)} placeholder="Descrição" className={input} />
            <select value={badgeType} onChange={(e) => setBadgeType(e.target.value as typeof badgeType)} className={input}>
              <option value="reconhecimento">Reconhecimento</option>
              <option value="historico">Histórico</option>
            </select>
            <textarea
              rows={2}
              value={badgeCriteria}
              onChange={(e) => setBadgeCriteria(e.target.value)}
              placeholder="Critérios de atribuição"
              className={input}
            />
            <button
              type="button"
              onClick={createBadge}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Plus size={15} /> Criar distintivo
            </button>
          </div>
          <ul className="mt-5 space-y-2">
            {badges.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span>
                  {b.name} <span className="text-xs text-muted-foreground">({b.badge_type})</span>
                </span>
                <button type="button" onClick={() => removeRow("blog_badges", b.id, "admin-badges")} className="text-destructive">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Atribuir a um autor</h2>
          <div className="mt-3 space-y-2">
            <select value={awardAuthor} onChange={(e) => setAwardAuthor(e.target.value)} className={input}>
              <option value="">— Autor —</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select value={awardBadge} onChange={(e) => setAwardBadge(e.target.value)} className={input}>
              <option value="">— Distintivo —</option>
              {badges.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <textarea rows={2} value={awardReason} onChange={(e) => setAwardReason(e.target.value)} placeholder="Motivo" className={input} />
            <button type="button" onClick={award} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Atribuir
            </button>
          </div>
          <ul className="mt-5 space-y-2">
            {awarded.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span>
                  {a.blog_authors?.name ?? "—"} · {a.blog_badges?.name ?? "—"}
                </span>
                <button
                  type="button"
                  onClick={() => removeRow("blog_author_badges", a.id, "admin-author-badges")}
                  className="text-destructive"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <h2 className="font-semibold text-foreground">Honras históricas</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="h-title">
                Título
              </label>
              <input id="h-title" value={honour.title} onChange={(e) => setHonour({ ...honour, title: e.target.value })} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="h-person">
                Pessoa homenageada
              </label>
              <input
                id="h-person"
                value={honour.person_name}
                onChange={(e) => setHonour({ ...honour, person_name: e.target.value })}
                className={input}
              />
            </div>
            <div>
              <label className={label} htmlFor="h-period">
                Período
              </label>
              <input id="h-period" value={honour.period} onChange={(e) => setHonour({ ...honour, period: e.target.value })} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="h-author">
                Autor associado
              </label>
              <select id="h-author" value={honour.author_id} onChange={(e) => setHonour({ ...honour, author_id: e.target.value })} className={input}>
                <option value="">— Nenhum —</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="h-narrative">
                Narrativa
              </label>
              <textarea
                id="h-narrative"
                rows={4}
                value={honour.narrative}
                onChange={(e) => setHonour({ ...honour, narrative: e.target.value })}
                className={input}
              />
            </div>
            <div>
              <p className={label}>Imagem</p>
              <input type="file" accept={UPLOAD_RULES.inline.accept} title={UPLOAD_RULES.inline.hint} onChange={(e) => e.target.files?.[0] && uploadHonourImage(e.target.files[0])} className="text-sm" />
              {honour.image_url ? <img src={honour.image_url} alt="" className="mt-2 h-20 rounded-lg object-cover" /> : null}
            </div>
          </div>
          <button type="button" onClick={createHonour} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Registar honra
          </button>
          <ul className="mt-5 space-y-2">
            {honours.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span>
                  {h.title} {h.person_name ? `· ${h.person_name}` : ""}
                </span>
                <button type="button" onClick={() => removeRow("blog_honours", h.id, "admin-honours")} className="text-destructive">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminLayout>
  );
};

export default AdminBlogRecognition;
