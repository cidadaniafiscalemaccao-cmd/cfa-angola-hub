import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Eye, Heart, MessageSquare, Pencil, Plus, Share2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { POST_STATUS_LABELS, formatDate, type PostStatus } from "@/lib/blog";

type Range = "hoje" | "7" | "30" | "ano" | "total";

const RANGES: { key: Range; label: string }[] = [
  { key: "hoje", label: "Hoje" },
  { key: "7", label: "7 dias" },
  { key: "30", label: "30 dias" },
  { key: "ano", label: "Este ano" },
  { key: "total", label: "Total" },
];

function since(range: Range): string | null {
  const now = new Date();
  if (range === "total") return null;
  if (range === "hoje") return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  if (range === "ano") return new Date(now.getFullYear(), 0, 1).toISOString();
  const days = Number(range);
  return new Date(now.getTime() - days * 86400000).toISOString();
}

const AdminBlog = () => {
  const [range, setRange] = useState<Range>("30");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "todos">("todos");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select(
          "id, title, slug, status, published_at, updated_at, view_count, like_count, comment_count, share_count, blog_categories(name), blog_authors(name)",
        )
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: views = 0 } = useQuery({
    queryKey: ["admin-blog-views", range],
    queryFn: async () => {
      let q = supabase.from("blog_views").select("id", { count: "exact", head: true });
      const from = since(range);
      if (from) q = q.gte("created_at", from);
      const { count, error } = await q;
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: pendingComments = 0 } = useQuery({
    queryKey: ["admin-blog-pending-comments"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("blog_comments")
        .select("id", { count: "exact", head: true })
        .eq("status", "pendente");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const counts = useMemo(() => {
    const by = (s: PostStatus) => posts.filter((p) => p.status === s).length;
    return {
      publicados: by("publicado") + by("actualizado"),
      rascunhos: by("rascunho"),
      revisao: by("em_revisao"),
      agendados: by("agendado"),
      likes: posts.reduce((a, p) => a + p.like_count, 0),
      comentarios: posts.reduce((a, p) => a + p.comment_count, 0),
      partilhas: posts.reduce((a, p) => a + p.share_count, 0),
    };
  }, [posts]);

  const filtered = statusFilter === "todos" ? posts : posts.filter((p) => p.status === statusFilter);

  const rankings = useMemo(
    () => ({
      lidos: [...posts].sort((a, b) => b.view_count - a.view_count).slice(0, 5),
      gostados: [...posts].sort((a, b) => b.like_count - a.like_count).slice(0, 5),
      comentados: [...posts].sort((a, b) => b.comment_count - a.comment_count).slice(0, 5),
    }),
    [posts],
  );

  const card = "rounded-xl border border-border bg-card p-4";

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Blog CFA</h1>
          <p className="text-sm text-muted-foreground">Painel editorial: artigos, métricas e moderação.</p>
        </div>
        <Link
          to="/gestao/blog/artigo/novo"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          <Plus size={16} /> Novo artigo
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRange(r.key)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              range === r.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={card}>
          <p className="text-xs text-muted-foreground">Visualizações ({RANGES.find((r) => r.key === range)?.label})</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-foreground">
            <Eye size={18} className="text-primary" /> {views}
          </p>
        </div>
        <div className={card}>
          <p className="text-xs text-muted-foreground">Gostos totais</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-foreground">
            <Heart size={18} className="text-primary" /> {counts.likes}
          </p>
        </div>
        <div className={card}>
          <p className="text-xs text-muted-foreground">Comentários</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-foreground">
            <MessageSquare size={18} className="text-primary" /> {counts.comentarios}
          </p>
          {pendingComments > 0 ? (
            <Link to="/gestao/blog/comentarios" className="mt-1 block text-xs font-semibold text-destructive">
              {pendingComments} a aguardar moderação
            </Link>
          ) : null}
        </div>
        <div className={card}>
          <p className="text-xs text-muted-foreground">Partilhas</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-foreground">
            <Share2 size={18} className="text-primary" /> {counts.partilhas}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        {[
          ["Publicados", counts.publicados],
          ["Rascunhos", counts.rascunhos],
          ["Em revisão", counts.revisao],
          ["Agendados", counts.agendados],
        ].map(([l, v]) => (
          <div key={l as string} className={card}>
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {(["todos", ...(Object.keys(POST_STATUS_LABELS) as PostStatus[])] as (PostStatus | "todos")[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              statusFilter === s ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {s === "todos" ? "Todos" : POST_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Categoria</th>
              <th className="px-4 py-3">Autor</th>
              <th className="px-4 py-3">Publicado</th>
              <th className="px-4 py-3 text-right">Leituras</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                  A carregar…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                  Nenhum artigo neste estado.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-foreground">{p.title}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{POST_STATUS_LABELS[p.status as PostStatus]}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.blog_categories?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.blog_authors?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.published_at)}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{p.view_count}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/gestao/blog/artigo/${p.id}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Pencil size={14} /> Editar
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {[
          ["Mais lidos", rankings.lidos, (p: { view_count: number }) => p.view_count],
          ["Mais gostados", rankings.gostados, (p: { like_count: number }) => p.like_count],
          ["Mais comentados", rankings.comentados, (p: { comment_count: number }) => p.comment_count],
        ].map(([title, list, metric]) => (
          <div key={title as string} className={card}>
            <h2 className="font-semibold text-foreground">{title as string}</h2>
            <ol className="mt-3 space-y-2 text-sm">
              {(list as typeof posts).map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3">
                  <Link to={`/gestao/blog/artigo/${p.id}`} className="text-muted-foreground hover:text-primary">
                    {p.title}
                  </Link>
                  <span className="font-semibold text-foreground">{(metric as (x: typeof p) => number)(p)}</span>
                </li>
              ))}
              {(list as typeof posts).length === 0 ? <li className="text-muted-foreground">Sem dados.</li> : null}
            </ol>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminBlog;
