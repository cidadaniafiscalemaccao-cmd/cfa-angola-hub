// Shared types + helpers for the CFA Blog module.
import { supabase } from "@/integrations/supabase/client";
import { prepareUpload, type UploadUse } from "@/lib/blogUploadRules";

export type PostStatus =
  | "rascunho"
  | "em_revisao"
  | "aprovado"
  | "agendado"
  | "publicado"
  | "actualizado"
  | "arquivado";

export const POST_STATUS_LABELS: Record<PostStatus, string> = {
  rascunho: "Rascunho",
  em_revisao: "Em revisão",
  aprovado: "Aprovado",
  agendado: "Agendado",
  publicado: "Publicado",
  actualizado: "Actualizado",
  arquivado: "Arquivado",
};

export const PUBLIC_STATUSES: PostStatus[] = ["publicado", "actualizado"];

export type CommentStatus = "pendente" | "aprovado" | "rejeitado" | "spam";

export const COMMENT_STATUS_LABELS: Record<CommentStatus, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
  spam: "Spam",
};

// ---------------------------------------------------------------- content blocks
export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string; cite?: string }
  | { type: "table"; header: boolean; rows: string[][] }
  | { type: "image"; url: string; alt: string; caption?: string }
  | { type: "gallery"; images: { url: string; alt: string; caption?: string }[] }
  | { type: "video"; url: string; caption?: string }
  | { type: "youtube"; videoId: string; caption?: string }
  | { type: "audio"; url: string; caption?: string }
  | { type: "file"; url: string; name: string; description?: string }
  | { type: "embed"; url: string; caption?: string }
  | { type: "button"; label: string; href: string }
  | { type: "callout"; variant: "info" | "aviso" | "destaque"; title?: string; text: string };

export type PostContent = { blocks: Block[] };

export const EMPTY_CONTENT: PostContent = { blocks: [] };

export function parseContent(value: unknown): PostContent {
  if (value && typeof value === "object" && Array.isArray((value as PostContent).blocks)) {
    return value as PostContent;
  }
  return EMPTY_CONTENT;
}

/** Domains allowed in generic embeds (defence against arbitrary iframes). */
export const EMBED_WHITELIST = [
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "player.vimeo.com",
  "vimeo.com",
  "open.spotify.com",
  "docs.google.com",
  "drive.google.com",
  "w.soundcloud.com",
];

export function isAllowedEmbed(url: string) {
  try {
    return EMBED_WHITELIST.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function youtubeId(input: string) {
  const trimmed = input.trim();
  try {
    const u = new URL(trimmed);
    if (u.hostname === "youtu.be") return u.pathname.slice(1);
    const v = u.searchParams.get("v");
    if (v) return v;
    const parts = u.pathname.split("/");
    return parts[parts.length - 1] || trimmed;
  } catch {
    return trimmed;
  }
}

// ---------------------------------------------------------------- text helpers
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function blockText(block: Block): string {
  switch (block.type) {
    case "paragraph":
    case "heading":
      return block.text;
    case "quote":
      return block.text;
    case "callout":
      return `${block.title ?? ""} ${block.text}`;
    case "list":
      return block.items.join(" ");
    case "table":
      return block.rows.flat().join(" ");
    default:
      return "";
  }
}

export function readingMinutes(content: PostContent) {
  const words = content.blocks.map(blockText).join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function headings(content: PostContent) {
  return content.blocks
    .map((b, i) => (b.type === "heading" ? { id: `sec-${i}`, level: b.level, text: b.text } : null))
    .filter((h): h is { id: string; level: 2 | 3; text: string } => h !== null);
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" });
}

export const BLOG_BASE = "/blog";
export const TAXQUEST_URL = "https://taxquest.cfaangola.org";

export function postPath(slug: string) {
  return `${BLOG_BASE}/${slug}`;
}

export function postUrl(slug: string) {
  return `${window.location.origin}${postPath(slug)}`;
}

// ---------------------------------------------------------------- media upload
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export async function uploadBlogFile(original: File, use: UploadUse = "any") {
  const file = await prepareUpload(original, use);
  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("blog-media").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;

  const { data, error: signError } = await supabase.storage.from("blog-media").createSignedUrl(path, TEN_YEARS);
  if (signError || !data) throw signError ?? new Error("Não foi possível gerar o endereço do ficheiro");

  return { path, url: data.signedUrl, file };
}

export function mediaKindFor(file: File): "image" | "pdf" | "document" | "file" | "video" | "audio" {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type === "application/pdf") return "pdf";
  if (file.type.includes("word") || file.type.includes("sheet") || file.type.includes("presentation")) return "document";
  return "file";
}

// ---------------------------------------------------------------- view tracking
export async function trackPostView(postId: string) {
  const key = `cfa-blog-view-${postId}`;
  const last = sessionStorage.getItem(key);
  if (last && Date.now() - Number(last) < 6 * 60 * 60 * 1000) return;
  sessionStorage.setItem(key, String(Date.now()));
  try {
    await supabase.functions.invoke("blog-track-view", {
      body: { post_id: postId, referrer: document.referrer || null, locale: navigator.language || null },
    });
  } catch {
    /* silencioso: métricas nunca devem quebrar a leitura */
  }
}
