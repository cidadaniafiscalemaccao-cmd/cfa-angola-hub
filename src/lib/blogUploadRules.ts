import { compressImage } from "@/lib/compressImage";

export type UploadUse = "cover" | "social" | "inline" | "gallery" | "author" | "video" | "audio" | "document" | "any";

interface Rule {
  label: string;
  hint: string;
  accept: string;
  maxMB: number;
  /** Target max width for automatic image compression. */
  maxWidth?: number;
}

const IMG = "image/jpeg,image/png,image/webp";

export const UPLOAD_RULES: Record<UploadUse, Rule> = {
  cover: { label: "Capa", hint: "Ideal 1600 x 900 (16:9) · JPG, PNG ou WebP · até 5 MB", accept: IMG, maxMB: 5, maxWidth: 1600 },
  social: { label: "Imagem social", hint: "Ideal 1200 x 630 · JPG, PNG ou WebP · até 5 MB", accept: IMG, maxMB: 5, maxWidth: 1200 },
  inline: { label: "Imagem", hint: "Largura ideal 1200 · JPG, PNG ou WebP · até 5 MB", accept: IMG, maxMB: 5, maxWidth: 1200 },
  gallery: { label: "Galeria", hint: "Ideal 1200 x 800 · JPG, PNG ou WebP · até 5 MB por imagem", accept: IMG, maxMB: 5, maxWidth: 1200 },
  author: { label: "Autor", hint: "Ideal 400 x 400 (quadrada) · JPG, PNG ou WebP · até 2 MB", accept: IMG, maxMB: 2, maxWidth: 400 },
  video: { label: "Vídeo", hint: "MP4 (H.264) · até 1920 de largura · até 50 MB", accept: "video/mp4", maxMB: 50 },
  audio: { label: "Áudio", hint: "MP3 ou M4A · até 20 MB", accept: "audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a", maxMB: 20 },
  document: {
    label: "Documento",
    hint: "PDF, DOCX, XLSX ou PPTX · até 20 MB",
    accept: ".pdf,.docx,.xlsx,.pptx,application/pdf",
    maxMB: 20,
  },
  any: {
    label: "Ficheiro",
    hint: "Imagens até 5 MB (comprimidas automaticamente) · vídeo MP4 até 50 MB · PDF/áudio até 20 MB",
    accept: `${IMG},video/mp4,audio/mpeg,audio/mp4,.m4a,.pdf,.docx,.xlsx,.pptx`,
    maxMB: 50,
  },
};

function ruleFor(file: File, use: UploadUse): Rule {
  if (use !== "any") return UPLOAD_RULES[use];
  if (file.type.startsWith("image/")) return UPLOAD_RULES.inline;
  if (file.type.startsWith("video/")) return UPLOAD_RULES.video;
  if (file.type.startsWith("audio/")) return UPLOAD_RULES.audio;
  return UPLOAD_RULES.document;
}

function matchesAccept(file: File, accept: string) {
  const name = file.name.toLowerCase();
  return accept.split(",").some((a) => {
    const t = a.trim().toLowerCase();
    if (t.startsWith(".")) return name.endsWith(t);
    return file.type.toLowerCase() === t;
  });
}

/** Validates and (for images) compresses a file. Throws a Portuguese message on failure. */
export async function prepareUpload(file: File, use: UploadUse = "any"): Promise<File> {
  const rule = ruleFor(file, use);
  if (!matchesAccept(file, rule.accept)) {
    throw new Error(`Formato não suportado em "${file.name}". ${rule.hint}`);
  }
  if (file.size > rule.maxMB * 1024 * 1024) {
    throw new Error(`"${file.name}" excede ${rule.maxMB} MB. ${rule.hint}`);
  }
  const alreadyLight = file.size < 200 * 1024 && /image\/(webp|jpeg|avif)/.test(file.type);
  if (rule.maxWidth && !alreadyLight && file.type.startsWith("image/") && file.type !== "image/gif" && file.type !== "image/svg+xml") {
    try {
      const blob = await compressImage(file, rule.maxWidth, 0.8);
      if (blob.size < file.size) {
        const base = file.name.replace(/\.[^.]+$/, "");
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        return new File([blob], `${base}.${ext}`, { type: blob.type });
      }
    } catch {
      /* se a compressão falhar, envia o original */
    }
  }
  return file;
}
