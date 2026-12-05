import { UPLOAD_RULES } from "@/lib/blogUploadRules";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { slugify, uploadBlogFile } from "@/lib/blog";
import { SOCIAL_NETWORKS, networkFor, normalizeUrl } from "@/lib/socialNetworks";
import { parseLinks } from "@/components/blog/AuthorCard";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

interface Draft {
  id?: string;
  name: string;
  slug: string;
  photo_url: string;
  bio: string;
  topic_area: string;
  joined_at: string;
  links: Record<string, string>;
  visible: boolean;
  internal_notes: string;
}

const EMPTY: Draft = {
  name: "",
  slug: "",
  photo_url: "",
  bio: "",
  topic_area: "",
  joined_at: "",
  links: {},
  visible: true,
  internal_notes: "",
};

const AdminBlogAuthors = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: authors = [], isLoading } = useQuery({
    queryKey: ["admin-blog-authors-full"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_authors").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  const parseLinksInput = (value: Record<string, string>) =>
    SOCIAL_NETWORKS.filter((n) => value[n.key]?.trim()).map((n) => ({ label: n.key, url: normalizeUrl(value[n.key]) }));

  const save = async () => {
    if (!draft || !draft.name.trim()) return;
    setBusy(true);
    const payload = {
      name: draft.name.trim(),
      slug: slugify(draft.slug || draft.name),
      photo_url: draft.photo_url || null,
      bio: draft.bio || null,
      topic_area: draft.topic_area || null,
      joined_at: draft.joined_at || null,
      professional_links: parseLinksInput(draft.links) as unknown as never,
      visible: draft.visible,
      internal_notes: draft.internal_notes || null,
    };
    const { error } = draft.id
      ? await supabase.from("blog_authors").update(payload).eq("id", draft.id)
      : await supabase.from("blog_authors").insert({ ...payload, created_by: user?.id ?? null });
    setBusy(false);
    if (error) {
      toast({ title: "Erro ao guardar autor", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction(draft.id ? "blog_author_update" : "blog_author_create", "blog_authors", { name: payload.name });
    setDraft(null);
    qc.invalidateQueries({ queryKey: ["admin-blog-authors-full"] });
    toast({ title: "Perfil editorial guardado" });
  };

  const remove = async (id: string) => {
    if (!window.confirm("Eliminar este perfil de autor?")) return;
    const { error } = await supabase.from("blog_authors").delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível eliminar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_author_delete", "blog_authors", { author_id: id });
    qc.invalidateQueries({ queryKey: ["admin-blog-authors-full"] });
  };

  const uploadPhoto = async (file: File) => {
    try {
      const { url } = await uploadBlogFile(file, "author");
      setDraft((d) => (d ? { ...d, photo_url: url } : d));
    } catch (e) {
      toast({ title: "Falha no envio", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Autores e convidados</h1>
          <p className="text-sm text-muted-foreground">Perfis editoriais criados internamente — os autores não têm conta de acesso.</p>
        </div>
        <button
          type="button"
          onClick={() => setDraft(EMPTY)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          <Plus size={16} /> Novo autor
        </button>
      </div>

      {draft ? (
        <div className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">{draft.id ? "Editar autor" : "Novo autor"}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="a-name">
                Nome
              </label>
              <input id="a-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="a-slug">
                Slug
              </label>
              <input
                id="a-slug"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder={slugify(draft.name)}
                className={input}
              />
            </div>
            <div>
              <label className={label} htmlFor="a-topic">
                Área temática
              </label>
              <input id="a-topic" value={draft.topic_area} onChange={(e) => setDraft({ ...draft, topic_area: e.target.value })} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="a-joined">
                Data de entrada
              </label>
              <input
                id="a-joined"
                type="date"
                value={draft.joined_at}
                onChange={(e) => setDraft({ ...draft, joined_at: e.target.value })}
                className={input}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="a-bio">
                Biografia
              </label>
              <textarea id="a-bio" rows={4} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} className={input} />
            </div>
            <div className="sm:col-span-2">
              <p className={label}>Redes sociais (cole apenas o link — no perfil aparece só o ícone)</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {SOCIAL_NETWORKS.map((n) => {
                  const Icon = n.icon;
                  return (
                    <label key={n.key} className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" title={n.label}>
                        <Icon size={16} />
                      </span>
                      <input
                        aria-label={n.label}
                        value={draft.links[n.key] ?? ""}
                        onChange={(e) => setDraft({ ...draft, links: { ...draft.links, [n.key]: e.target.value } })}
                        placeholder={n.placeholder}
                        className={input}
                      />
                    </label>
                  );
                })}
              </div>
            </div>
            <div>
              <p className={label}>Fotografia</p>
              <input type="file" accept={UPLOAD_RULES.author.accept} onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} className="text-sm" />
              <p className="mt-1 text-xs text-muted-foreground">{UPLOAD_RULES.author.hint}</p>
              {draft.photo_url ? <img src={draft.photo_url} alt="" className="mt-3 h-20 w-20 rounded-full object-cover" /> : null}
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="a-notes">
                Notas internas (não públicas)
              </label>
              <textarea
                id="a-notes"
                rows={2}
                value={draft.internal_notes}
                onChange={(e) => setDraft({ ...draft, internal_notes: e.target.value })}
                className={input}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.visible} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />
              Visível no site
            </label>
          </div>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "A guardar…" : "Guardar"}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium">
              Cancelar
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <p className="text-muted-foreground">A carregar…</p>
        ) : (
          authors.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4">
              {a.photo_url ? (
                <img src={a.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  {a.name.charAt(0)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">{a.name}</p>
                <p className="text-xs text-muted-foreground">
                  {a.topic_area ?? "—"} · /{a.slug} · {a.visible ? "visível" : "oculto"}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    id: a.id,
                    name: a.name,
                    slug: a.slug,
                    photo_url: a.photo_url ?? "",
                    bio: a.bio ?? "",
                    topic_area: a.topic_area ?? "",
                    joined_at: a.joined_at ?? "",
                    links: Object.fromEntries(
                      parseLinks(a.professional_links).map((l) => [networkFor(l.label, l.url).key, l.url]),
                    ),
                    visible: a.visible,
                    internal_notes: a.internal_notes ?? "",
                  })
                }
                className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                <Pencil size={14} /> Editar
              </button>
              <button
                type="button"
                onClick={() => remove(a.id)}
                className="inline-flex items-center gap-1 text-sm text-destructive hover:underline"
              >
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBlogAuthors;
