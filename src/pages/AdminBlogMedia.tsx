import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Trash2, Upload } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { formatDate, mediaKindFor, uploadBlogFile } from "@/lib/blog";
import { UPLOAD_RULES } from "@/lib/blogUploadRules";
import type { Database } from "@/integrations/supabase/types";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";

const AdminBlogMedia = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const { data: media = [], isLoading } = useQuery({
    queryKey: ["admin-blog-media"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_media").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upload = async (files: FileList) => {
    setBusy(true);
    const list = Array.from(files);
    setProgress({ done: 0, total: list.length });
    await Promise.all(list.map(async (original) => {
      try {
        const { url, path, file } = await uploadBlogFile(original);
        await supabase.from("blog_media").insert({
          file_name: file.name,
          file_url: url,
          kind: mediaKindFor(file),
          mime_type: file.type,
          size_bytes: file.size,
          tags: [path.split("/")[0] ?? "blog"],
          uploaded_by: user?.id ?? null,
        });
      } catch (e) {
        toast({ title: `Falha ao enviar ${original.name}`, description: (e as Error).message, variant: "destructive" });
      } finally {
        setProgress((p) => ({ ...p, done: p.done + 1 }));
      }
    }));
    setBusy(false);
    await logAdminAction("blog_media_upload", "blog_media", { count: files.length });
    qc.invalidateQueries({ queryKey: ["admin-blog-media"] });
  };

  const updateRow = async (
    id: string,
    patch: Pick<Database["public"]["Tables"]["blog_media"]["Update"], "alt_text" | "description">,
  ) => {
    const { error } = await supabase.from("blog_media").update(patch).eq("id", id);
    if (error) toast({ title: "Erro ao actualizar", description: error.message, variant: "destructive" });
    else qc.invalidateQueries({ queryKey: ["admin-blog-media"] });
  };

  const remove = async (id: string) => {
    if (!window.confirm("Remover este ficheiro da biblioteca?")) return;
    const { error } = await supabase.from("blog_media").delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível remover", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_media_delete", "blog_media", { media_id: id });
    qc.invalidateQueries({ queryKey: ["admin-blog-media"] });
  };

  const list = media.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [m.file_name, m.alt_text, m.description].some((v) => (v ?? "").toLowerCase().includes(q));
  });

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-foreground">Biblioteca de mídia</h1>
      <p className="text-sm text-muted-foreground">Imagens, PDFs e outros ficheiros usados nos artigos do blog.</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Upload size={15} /> {busy ? `A enviar ${progress.done}/${progress.total}…` : "Enviar ficheiros"}
          <input type="file" multiple accept={UPLOAD_RULES.any.accept} className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
        </label>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar por nome ou descrição" className={`${input} max-w-xs`} />
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {UPLOAD_RULES.any.hint}. Capa: {UPLOAD_RULES.cover.hint}. Autor: {UPLOAD_RULES.author.hint}.
      </p>
      {busy && progress.total > 0 ? (
        <div className="mt-3 h-2 w-full max-w-sm overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
        </div>
      ) : null}

      {isLoading ? (
        <p className="mt-6 text-muted-foreground">A carregar…</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <article key={m.id} className="rounded-xl border border-border bg-card p-3">
              {m.kind === "image" ? (
                <img src={m.file_url} alt={m.alt_text ?? ""} loading="lazy" className="h-36 w-full rounded-lg object-cover" />
              ) : (
                <div className="flex h-36 items-center justify-center rounded-lg bg-muted text-xs font-semibold uppercase text-muted-foreground">
                  {m.kind}
                </div>
              )}
              <p className="mt-2 truncate text-sm font-medium text-foreground" title={m.file_name}>
                {m.file_name}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(m.created_at)} · {m.size_bytes ? `${Math.round(Number(m.size_bytes) / 1024)} KB` : "—"}
              </p>
              <input
                defaultValue={m.alt_text ?? ""}
                onBlur={(e) => updateRow(m.id, { alt_text: e.target.value || null })}
                placeholder="Texto alternativo"
                className={`${input} mt-2`}
              />
              <input
                defaultValue={m.description ?? ""}
                onBlur={(e) => updateRow(m.id, { description: e.target.value || null })}
                placeholder="Descrição"
                className={`${input} mt-2`}
              />
              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(m.file_url);
                    toast({ title: "Endereço copiado" });
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                >
                  <Copy size={13} /> Copiar link
                </button>
                <button type="button" onClick={() => remove(m.id)} className="inline-flex items-center gap-1 text-xs text-destructive">
                  <Trash2 size={13} /> Remover
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBlogMedia;
