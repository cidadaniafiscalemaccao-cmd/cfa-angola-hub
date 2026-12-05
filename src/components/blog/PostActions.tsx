import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Check, Heart, Link2, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { postUrl } from "@/lib/blog";

interface Props {
  postId: string;
  slug: string;
  title: string;
  likeCount: number;
}

const PostActions = ({ postId, slug, title, likeCount }: Props) => {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(likeCount);
  const [copied, setCopied] = useState(false);
  // Impede que o carregamento inicial (lento) desfaza um clique do utilizador.
  const actedRef = useRef(false);

  useEffect(() => setCount(likeCount), [likeCount]);

  useEffect(() => {
    if (!user) {
      setLiked(false);
      setSaved(false);
      return;
    }
    let active = true;
    actedRef.current = false;
    (async () => {
      const [{ data: like }, { data: save }] = await Promise.all([
        supabase.from("blog_likes").select("id").eq("post_id", postId).eq("user_id", user.id).maybeSingle(),
        supabase.from("blog_saved_posts").select("id").eq("post_id", postId).eq("user_id", user.id).maybeSingle(),
      ]);
      if (!active || actedRef.current) return;
      setLiked(!!like);
      setSaved(!!save);
    })();
    return () => {
      active = false;
    };
  }, [user, postId]);

  const requireAuth = () => {
    toast({
      title: "Entre na sua conta",
      description: "Precisa de sessão para gostar, guardar ou comentar.",
    });
  };

  const toggleLike = async () => {
    if (!user) return requireAuth();
    actedRef.current = true;
    if (liked) {
      await supabase.from("blog_likes").delete().eq("post_id", postId).eq("user_id", user.id);
      setLiked(false);
      setCount((c) => Math.max(0, c - 1));
    } else {
      const { error } = await supabase.from("blog_likes").insert({ post_id: postId, user_id: user.id });
      if (error) return;
      setLiked(true);
      setCount((c) => c + 1);
    }
  };

  const toggleSave = async () => {
    if (!user) return requireAuth();
    actedRef.current = true;
    if (saved) {
      await supabase.from("blog_saved_posts").delete().eq("post_id", postId).eq("user_id", user.id);
      setSaved(false);
    } else {
      const { error } = await supabase.from("blog_saved_posts").insert({ post_id: postId, user_id: user.id });
      if (!error) setSaved(true);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(postUrl(slug));
    setCopied(true);
    toast({ title: "Link copiado", description: "O endereço do artigo está na área de transferência." });
    window.setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    const url = postUrl(slug);
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title, url });
      } catch {
        /* utilizador cancelou */
      }
      return;
    }
    copyLink();
  };

  const btn =
    "inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={toggleLike} className={`${btn} ${liked ? "border-primary text-primary" : ""}`} aria-pressed={liked}>
        <Heart size={16} className={liked ? "fill-current" : ""} />
        {count}
        <span className="sr-only">Gostar do artigo</span>
      </button>
      <button type="button" onClick={toggleSave} className={`${btn} ${saved ? "border-primary text-primary" : ""}`} aria-pressed={saved}>
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        {saved ? "Guardado" : "Guardar"}
      </button>
      <button type="button" onClick={copyLink} className={btn}>
        {copied ? <Check size={16} /> : <Link2 size={16} />}
        Copiar link
      </button>
      <button type="button" onClick={share} className={btn}>
        <Share2 size={16} />
        Partilhar
      </button>
      {!user ? (
        <Link to="/blog/entrar" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">
          Entrar para interagir
        </Link>
      ) : null}
    </div>
  );
};

export default PostActions;
