import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/blog";

const Comments = ({ postId }: { postId: string }) => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const { data: comments = [] } = useQuery({
    queryKey: ["blog-comments", postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_comments")
        .select("id, body, author_name, created_at, status, user_id")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || body.trim().length < 3) return;
    setSending(true);
    const { error } = await supabase.from("blog_comments").insert({
      post_id: postId,
      user_id: user.id,
      body: body.trim().slice(0, 3000),
      author_name: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Leitor",
      status: "pendente",
    });
    setSending(false);
    if (error) {
      toast({ title: "Não foi possível enviar", description: error.message, variant: "destructive" });
      return;
    }
    setBody("");
    qc.invalidateQueries({ queryKey: ["blog-comments", postId] });
    toast({ title: "Comentário enviado", description: "Ficará visível após aprovação da equipa editorial." });
  };

  const visible = comments.filter((c) => c.status === "aprovado");
  const mine = comments.filter((c) => c.status !== "aprovado" && c.user_id === user?.id);

  return (
    <section className="mt-12 border-t border-border pt-8" aria-labelledby="comentarios">
      <h2 id="comentarios" className="font-heading flex items-center gap-2 text-2xl font-bold text-foreground">
        <MessageCircle size={22} className="text-primary" />
        Comentários ({visible.length})
      </h2>

      {user ? (
        <form onSubmit={submit} className="mt-5">
          <label htmlFor="comment-body" className="sr-only">
            O seu comentário
          </label>
          <textarea
            id="comment-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={3000}
            placeholder="Partilhe a sua opinião com respeito e clareza."
            className="w-full rounded-xl border border-border bg-background p-4 text-sm text-foreground focus:border-primary focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">Os comentários são moderados antes de publicados.</p>
            <button
              type="submit"
              disabled={sending || body.trim().length < 3}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {sending ? "A enviar…" : "Comentar"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          <Link to="/blog/entrar" className="font-semibold text-primary underline underline-offset-4">
            Entre na sua conta
          </Link>{" "}
          para comentar. A leitura do blog é sempre livre.
        </p>
      )}

      <ul className="mt-8 space-y-5">
        {visible.map((c) => (
          <li key={c.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-foreground">{c.author_name ?? "Leitor"}</span>
              <span className="text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-foreground/90">{c.body}</p>
          </li>
        ))}
        {mine.map((c) => (
          <li key={c.id} className="rounded-xl border border-dashed border-border bg-muted/30 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-foreground">O seu comentário</span>
              <span className="text-xs text-muted-foreground">Em moderação</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-foreground/80">{c.body}</p>
          </li>
        ))}
        {visible.length === 0 && mine.length === 0 ? (
          <li className="text-sm text-muted-foreground">Ainda sem comentários. Seja o primeiro a contribuir.</li>
        ) : null}
      </ul>
    </section>
  );
};

export default Comments;
