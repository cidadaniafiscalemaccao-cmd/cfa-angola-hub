import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { COMMENT_STATUS_LABELS, formatDate, type CommentStatus } from "@/lib/blog";

const AdminBlogComments = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [filter, setFilter] = useState<CommentStatus | "todos">("pendente");

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["admin-blog-comments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_comments")
        .select("id, body, author_name, status, created_at, blog_posts(title, slug)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const moderate = async (id: string, status: CommentStatus) => {
    const { error } = await supabase
      .from("blog_comments")
      .update({ status, moderated_by: user?.id ?? null, moderated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      toast({ title: "Não foi possível moderar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_comment_moderate", "blog_comments", { comment_id: id, status });
    qc.invalidateQueries({ queryKey: ["admin-blog-comments"] });
  };

  const remove = async (id: string) => {
    if (!window.confirm("Eliminar este comentário?")) return;
    const { error } = await supabase.from("blog_comments").delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível eliminar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_comment_delete", "blog_comments", { comment_id: id });
    qc.invalidateQueries({ queryKey: ["admin-blog-comments"] });
  };

  const list = filter === "todos" ? comments : comments.filter((c) => c.status === filter);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-foreground">Moderação de comentários</h1>
      <p className="text-sm text-muted-foreground">Aprove, rejeite ou marque como spam antes da publicação.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {(["todos", ...(Object.keys(COMMENT_STATUS_LABELS) as CommentStatus[])] as (CommentStatus | "todos")[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              filter === s ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {s === "todos" ? "Todos" : COMMENT_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {isLoading ? (
          <p className="text-muted-foreground">A carregar…</p>
        ) : list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Sem comentários neste estado.
          </p>
        ) : (
          list.map((c) => (
            <article key={c.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-foreground">{c.author_name ?? "Leitor"}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(c.created_at)} · {COMMENT_STATUS_LABELS[c.status as CommentStatus]}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Artigo: {c.blog_posts?.title ?? "—"}</p>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-foreground/90">{c.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => moderate(c.id, "aprovado")}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  onClick={() => moderate(c.id, "rejeitado")}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                >
                  Rejeitar
                </button>
                <button
                  type="button"
                  onClick={() => moderate(c.id, "spam")}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                >
                  Spam
                </button>
                <button
                  type="button"
                  onClick={() => remove(c.id)}
                  className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBlogComments;
