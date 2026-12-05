import { UPLOAD_RULES } from "@/lib/blogUploadRules";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import BlockEditor from "@/components/blog/BlockEditor";
import BlockRenderer from "@/components/blog/BlockRenderer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import {
  EMPTY_CONTENT,
  POST_STATUS_LABELS,
  parseContent,
  readingMinutes,
  slugify,
  uploadBlogFile,
  type PostContent,
  type PostStatus,
} from "@/lib/blog";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

const AdminBlogPost = () => {
  const { id = "novo" } = useParams();
  const isNew = id === "novo";
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [status, setStatus] = useState<PostStatus>("rascunho");
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [featured, setFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [content, setContent] = useState<PostContent>(EMPTY_CONTENT);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-blog-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_categories").select("id, name").order("sort_order");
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

  const { data: tags = [] } = useQuery({
    queryKey: ["admin-blog-tags"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_tags").select("id, name").order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: post } = useQuery({
    queryKey: ["admin-blog-post", id],
    enabled: !isNew,
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: existingTags } = useQuery({
    queryKey: ["admin-blog-post-tags", id],
    enabled: !isNew,
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_post_tags").select("tag_id").eq("post_id", id);
      if (error) throw error;
      return (data ?? []).map((t) => t.tag_id);
    },
  });

  useEffect(() => {
    if (!post) return;
    setTitle(post.title);
    setSubtitle(post.subtitle ?? "");
    setExcerpt(post.excerpt ?? "");
    setSlug(post.slug);
    setSlugTouched(true);
    setStatus(post.status as PostStatus);
    setCategoryId(post.category_id ?? "");
    setAuthorId(post.author_id ?? "");
    setCoverUrl(post.cover_url ?? "");
    setCoverAlt(post.cover_alt ?? "");
    setScheduledFor(post.scheduled_for ? post.scheduled_for.slice(0, 16) : "");
    setFeatured(post.featured);
    setSeoTitle(post.seo_title ?? "");
    setSeoDescription(post.seo_description ?? "");
    setFocusKeyword(post.focus_keyword ?? "");
    setOgImageUrl(post.og_image_url ?? "");
    setCanonicalUrl(post.canonical_url ?? "");
    setContent(parseContent(post.content));
  }, [post]);

  useEffect(() => {
    if (existingTags) setTagIds(existingTags);
  }, [existingTags]);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  const uploadCover = async (file: File, target: "cover" | "og") => {
    try {
      const { url } = await uploadBlogFile(file, target === "cover" ? "cover" : "social");
      if (target === "cover") setCoverUrl(url);
      else setOgImageUrl(url);
    } catch (e) {
      toast({ title: "Falha no envio", description: (e as Error).message, variant: "destructive" });
    }
  };

  const save = async () => {
    if (!title.trim() || !slug.trim()) {
      toast({ title: "Faltam dados", description: "Título e slug são obrigatórios.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const publishing = status === "publicado" || status === "actualizado";
    const payload = {
      title: title.trim(),
      subtitle: subtitle || null,
      excerpt: excerpt || null,
      slug: slugify(slug),
      status,
      content: content as unknown as never,
      category_id: categoryId || null,
      author_id: authorId || null,
      cover_url: coverUrl || null,
      cover_alt: coverAlt || null,
      scheduled_for: status === "agendado" && scheduledFor ? new Date(scheduledFor).toISOString() : null,
      featured,
      reading_minutes: readingMinutes(content),
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
      focus_keyword: focusKeyword || null,
      og_image_url: ogImageUrl || null,
      canonical_url: canonicalUrl || null,
      last_edited_by: user?.id ?? null,
      published_at: publishing ? post?.published_at ?? new Date().toISOString() : post?.published_at ?? null,
      content_updated_at: publishing && post?.published_at ? new Date().toISOString() : post?.content_updated_at ?? null,
    };

    let postId = isNew ? "" : id;
    if (isNew) {
      const { data, error } = await supabase
        .from("blog_posts")
        .insert({ ...payload, created_by: user?.id ?? null })
        .select("id")
        .single();
      if (error) {
        setSaving(false);
        toast({ title: "Erro ao criar artigo", description: error.message, variant: "destructive" });
        return;
      }
      postId = data.id;
    } else {
      const { error } = await supabase.from("blog_posts").update(payload).eq("id", id);
      if (error) {
        setSaving(false);
        toast({ title: "Erro ao guardar", description: error.message, variant: "destructive" });
        return;
      }
    }

    // Feedback imediato; tarefas secundárias correm em paralelo, em segundo plano.
    setSaving(false);
    toast({ title: "Artigo guardado", description: "As alterações foram gravadas." });
    if (isNew) navigate(`/gestao/blog/artigo/${postId}`, { replace: true });

    const background: PromiseLike<unknown>[] = [
      (async () => {
        await supabase.from("blog_post_tags").delete().eq("post_id", postId);
        if (tagIds.length > 0) {
          await supabase.from("blog_post_tags").insert(tagIds.map((tag_id) => ({ post_id: postId, tag_id })));
        }
      })(),
      logAdminAction(isNew ? "blog_post_create" : "blog_post_update", "blog_posts", { post_id: postId, status }),
    ];
    if (!isNew) {
      background.push(
        supabase.from("blog_post_revisions").insert({
          post_id: id,
          snapshot: payload as unknown as never,
          edited_by: user?.id ?? null,
          note: `Estado: ${POST_STATUS_LABELS[status]}`,
        }),
      );
    }
    Promise.allSettled(background);
  };

  const remove = async () => {
    if (isNew || !window.confirm("Arquivar definitivamente este artigo? Esta acção elimina o registo.")) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);
    if (error) {
      toast({ title: "Não foi possível eliminar", description: error.message, variant: "destructive" });
      return;
    }
    await logAdminAction("blog_post_delete", "blog_posts", { post_id: id });
    navigate("/gestao/blog");
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/gestao/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={14} /> Artigos
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{isNew ? "Novo artigo" : "Editar artigo"}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreview((v) => !v)}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:border-primary"
          >
            {preview ? "Voltar ao editor" : "Pré-visualizar"}
          </button>
          {!isNew ? (
            <button
              type="button"
              onClick={remove}
              className="inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
            >
              <Trash2 size={15} /> Eliminar
            </button>
          ) : null}
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Save size={15} /> {saving ? "A guardar…" : "Guardar"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <label className={label} htmlFor="title">
              Título
            </label>
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
            <label className={`${label} mt-4`} htmlFor="subtitle">
              Subtítulo
            </label>
            <input id="subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={input} />
            <label className={`${label} mt-4`} htmlFor="excerpt">
              Resumo
            </label>
            <textarea id="excerpt" rows={3} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={input} />
            <label className={`${label} mt-4`} htmlFor="slug">
              Slug (endereço permanente)
            </label>
            <input
              id="slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              className={input}
            />
            <p className="mt-1 text-xs text-muted-foreground">cfaangola.org/blog/{slugify(slug) || "titulo-do-artigo"}</p>
          </div>

          {preview ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-heading text-2xl font-bold text-foreground">{title || "Sem título"}</h2>
              <div className="mt-4">
                <BlockRenderer content={content} />
              </div>
            </div>
          ) : (
            <BlockEditor content={content} onChange={setContent} />
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <label className={label} htmlFor="status">
              Estado editorial
            </label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value as PostStatus)} className={input}>
              {(Object.keys(POST_STATUS_LABELS) as PostStatus[]).map((s) => (
                <option key={s} value={s}>
                  {POST_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            {status === "agendado" ? (
              <>
                <label className={`${label} mt-4`} htmlFor="scheduled">
                  Publicar em
                </label>
                <input
                  id="scheduled"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className={input}
                />
              </>
            ) : null}
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Artigo em destaque
            </label>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <label className={label} htmlFor="category">
              Categoria principal
            </label>
            <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
              <option value="">— Selecionar —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <label className={`${label} mt-4`} htmlFor="author">
              Autor
            </label>
            <select id="author" value={authorId} onChange={(e) => setAuthorId(e.target.value)} className={input}>
              <option value="">— Selecionar —</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            <p className={`${label} mt-4`}>Tags</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => {
                const active = tagIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTagIds(active ? tagIds.filter((x) => x !== t.id) : [...tagIds, t.id])}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <p className={label}>Imagem de capa</p>
            <input type="file" accept={UPLOAD_RULES.cover.accept} onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0], "cover")} className="text-sm" />
            <p className="mt-1 text-xs text-muted-foreground">{UPLOAD_RULES.cover.hint}</p>
            <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="URL da capa" className={`${input} mt-2`} />
            <label className={`${label} mt-3`} htmlFor="coverAlt">
              Texto alternativo da capa
            </label>
            <input id="coverAlt" value={coverAlt} onChange={(e) => setCoverAlt(e.target.value)} className={input} />
            {coverUrl ? <img src={coverUrl} alt={coverAlt} className="mt-3 max-h-40 w-full rounded-lg object-cover" /> : null}
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-3 text-sm font-semibold text-foreground">SEO</p>
            <label className={label} htmlFor="seoTitle">
              SEO title
            </label>
            <input id="seoTitle" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} maxLength={70} className={input} />
            <label className={`${label} mt-3`} htmlFor="seoDesc">
              Meta description
            </label>
            <textarea
              id="seoDesc"
              rows={3}
              maxLength={165}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={input}
            />
            <label className={`${label} mt-3`} htmlFor="keyword">
              Palavra-chave principal
            </label>
            <input id="keyword" value={focusKeyword} onChange={(e) => setFocusKeyword(e.target.value)} className={input} />
            <p className={`${label} mt-3`}>Imagem Open Graph</p>
            <input type="file" accept={UPLOAD_RULES.social.accept} onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0], "og")} className="text-sm" />
            <p className="mt-1 text-xs text-muted-foreground">{UPLOAD_RULES.social.hint}</p>
            <input value={ogImageUrl} onChange={(e) => setOgImageUrl(e.target.value)} placeholder="URL Open Graph" className={`${input} mt-2`} />
            <label className={`${label} mt-3`} htmlFor="canonical">
              Canonical URL
            </label>
            <input id="canonical" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} className={input} />
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
};

export default AdminBlogPost;
