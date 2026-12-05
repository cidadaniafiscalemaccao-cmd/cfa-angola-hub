import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type PostContent,
  mediaKindFor,
  uploadBlogFile,
  youtubeId,
} from "@/lib/blog";
import { UPLOAD_RULES, type UploadUse } from "@/lib/blogUploadRules";

const NEW_BLOCKS: { type: Block["type"]; label: string; make: () => Block }[] = [
  { type: "paragraph", label: "Parágrafo", make: () => ({ type: "paragraph", text: "" }) },
  { type: "heading", label: "Título H2", make: () => ({ type: "heading", level: 2, text: "" }) },
  { type: "list", label: "Lista", make: () => ({ type: "list", ordered: false, items: [""] }) },
  { type: "quote", label: "Citação", make: () => ({ type: "quote", text: "" }) },
  { type: "table", label: "Tabela", make: () => ({ type: "table", header: true, rows: [["", ""], ["", ""]] }) },
  { type: "image", label: "Imagem", make: () => ({ type: "image", url: "", alt: "" }) },
  { type: "gallery", label: "Galeria", make: () => ({ type: "gallery", images: [] }) },
  { type: "video", label: "Vídeo", make: () => ({ type: "video", url: "" }) },
  { type: "youtube", label: "YouTube", make: () => ({ type: "youtube", videoId: "" }) },
  { type: "audio", label: "Áudio", make: () => ({ type: "audio", url: "" }) },
  { type: "file", label: "Ficheiro/PDF", make: () => ({ type: "file", url: "", name: "" }) },
  { type: "embed", label: "Embed", make: () => ({ type: "embed", url: "" }) },
  { type: "button", label: "Botão", make: () => ({ type: "button", label: "", href: "" }) },
  { type: "callout", label: "Caixa informativa", make: () => ({ type: "callout", variant: "info", text: "" }) },
];

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

async function registerMedia(file: File, url: string, altText: string) {
  await supabase.from("blog_media").insert({
    file_name: file.name,
    file_url: url,
    kind: mediaKindFor(file),
    mime_type: file.type,
    size_bytes: file.size,
    alt_text: altText || null,
  });
}

/** Upload helper button used by media blocks. */
const UploadButton = ({ onDone, use = "any" }: { onDone: (url: string, file: File) => void; use?: UploadUse }) => {
  const rule = UPLOAD_RULES[use];
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const { url, file: sent } = await uploadBlogFile(file, use);
      await void registerMedia(sent, url, "");
      onDone(url, sent);
    } catch (e) {
      toast({ title: "Falha no envio", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={rule.accept}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0] ?? undefined)}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary disabled:opacity-50"
      >
        <Upload size={14} />
        {busy ? "A optimizar e enviar…" : "Enviar ficheiro"}
      </button>
      <p className="mt-1 text-xs text-muted-foreground">{rule.hint}</p>
    </>
  );
};

interface Props {
  content: PostContent;
  onChange: (content: PostContent) => void;
}

const BlockEditor = ({ content, onChange }: Props) => {
  const blocks = content.blocks;
  const set = (next: Block[]) => onChange({ blocks: next });
  const update = (index: number, block: Block) => set(blocks.map((b, i) => (i === index ? block : b)));
  const add = (block: Block) => set([...blocks, block]);
  const remove = (index: number) => set(blocks.filter((_, i) => i !== index));
  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    set(next);
  };

  return (
    <div className="space-y-4">
      {blocks.map((block, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              {NEW_BLOCKS.find((n) => n.type === block.type)?.label ?? block.type}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(i, -1)} aria-label="Mover para cima" className="rounded p-1.5 hover:bg-muted">
                <ArrowUp size={14} />
              </button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Mover para baixo" className="rounded p-1.5 hover:bg-muted">
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label="Remover bloco"
                className="rounded p-1.5 text-destructive hover:bg-destructive/10"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {block.type === "paragraph" ? (
            <textarea
              rows={4}
              value={block.text}
              onChange={(e) => update(i, { ...block, text: e.target.value })}
              placeholder="Escreva o texto. Use **negrito** e *itálico*."
              className={input}
            />
          ) : null}

          {block.type === "heading" ? (
            <div className="flex gap-2">
              <select
                value={block.level}
                onChange={(e) => update(i, { ...block, level: Number(e.target.value) as 2 | 3 })}
                className="w-24 rounded-lg border border-border bg-background px-2 py-2 text-sm"
                aria-label="Nível do título"
              >
                <option value={2}>H2</option>
                <option value={3}>H3</option>
              </select>
              <input value={block.text} onChange={(e) => update(i, { ...block, text: e.target.value })} className={input} />
            </div>
          ) : null}

          {block.type === "list" ? (
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={block.ordered}
                  onChange={(e) => update(i, { ...block, ordered: e.target.checked })}
                />
                Lista numerada
              </label>
              {block.items.map((item, k) => (
                <div key={k} className="flex gap-2">
                  <input
                    value={item}
                    onChange={(e) => update(i, { ...block, items: block.items.map((it, x) => (x === k ? e.target.value : it)) })}
                    className={input}
                  />
                  <button
                    type="button"
                    onClick={() => update(i, { ...block, items: block.items.filter((_, x) => x !== k) })}
                    aria-label="Remover item"
                    className="rounded p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => update(i, { ...block, items: [...block.items, ""] })}
                className="text-sm font-semibold text-primary"
              >
                + Adicionar item
              </button>
            </div>
          ) : null}

          {block.type === "quote" ? (
            <div className="space-y-2">
              <textarea rows={3} value={block.text} onChange={(e) => update(i, { ...block, text: e.target.value })} className={input} />
              <input
                value={block.cite ?? ""}
                onChange={(e) => update(i, { ...block, cite: e.target.value })}
                placeholder="Fonte (opcional)"
                className={input}
              />
            </div>
          ) : null}

          {block.type === "table" ? (
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={block.header} onChange={(e) => update(i, { ...block, header: e.target.checked })} />
                Primeira linha é cabeçalho
              </label>
              <div className="space-y-2">
                {block.rows.map((row, r) => (
                  <div key={r} className="flex gap-2">
                    {row.map((cell, c) => (
                      <input
                        key={c}
                        value={cell}
                        onChange={(e) =>
                          update(i, {
                            ...block,
                            rows: block.rows.map((rr, ri) => (ri === r ? rr.map((cc, ci) => (ci === c ? e.target.value : cc)) : rr)),
                          })
                        }
                        className={input}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => update(i, { ...block, rows: block.rows.filter((_, ri) => ri !== r) })}
                      aria-label="Remover linha"
                      className="rounded p-2 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 text-sm font-semibold text-primary">
                <button
                  type="button"
                  onClick={() => update(i, { ...block, rows: [...block.rows, block.rows[0]?.map(() => "") ?? [""]] })}
                >
                  + Linha
                </button>
                <button type="button" onClick={() => update(i, { ...block, rows: block.rows.map((r) => [...r, ""]) })}>
                  + Coluna
                </button>
              </div>
            </div>
          ) : null}

          {block.type === "image" ? (
            <div className="space-y-2">
              <UploadButton use="inline" onDone={(url) => update(i, { ...block, url })} />
              <input value={block.url} onChange={(e) => update(i, { ...block, url: e.target.value })} placeholder="URL da imagem" className={input} />
              <div>
                <label className={label}>Texto alternativo (obrigatório)</label>
                <input value={block.alt} onChange={(e) => update(i, { ...block, alt: e.target.value })} className={input} />
              </div>
              <input
                value={block.caption ?? ""}
                onChange={(e) => update(i, { ...block, caption: e.target.value })}
                placeholder="Legenda (opcional)"
                className={input}
              />
              {block.url ? <img src={block.url} alt={block.alt} className="mt-2 max-h-48 rounded-lg object-cover" /> : null}
            </div>
          ) : null}

          {block.type === "gallery" ? (
            <div className="space-y-3">
              <UploadButton
                use="gallery"
                onDone={(url, file) => update(i, { ...block, images: [...block.images, { url, alt: file.name }] })}
              />
              {block.images.map((img, k) => (
                <div key={k} className="flex items-center gap-2">
                  <img src={img.url} alt={img.alt} className="h-14 w-14 rounded object-cover" />
                  <input
                    value={img.alt}
                    onChange={(e) =>
                      update(i, { ...block, images: block.images.map((im, x) => (x === k ? { ...im, alt: e.target.value } : im)) })
                    }
                    placeholder="Texto alternativo"
                    className={input}
                  />
                  <button
                    type="button"
                    onClick={() => update(i, { ...block, images: block.images.filter((_, x) => x !== k) })}
                    aria-label="Remover imagem"
                    className="rounded p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {block.type === "video" || block.type === "audio" ? (
            <div className="space-y-2">
              <UploadButton
                use={block.type === "video" ? "video" : "audio"}
                onDone={(url) => update(i, { ...block, url })}
              />
              <input value={block.url} onChange={(e) => update(i, { ...block, url: e.target.value })} placeholder="URL" className={input} />
              <input
                value={block.caption ?? ""}
                onChange={(e) => update(i, { ...block, caption: e.target.value })}
                placeholder="Legenda (opcional)"
                className={input}
              />
            </div>
          ) : null}

          {block.type === "youtube" ? (
            <input
              value={block.videoId}
              onChange={(e) => update(i, { ...block, videoId: youtubeId(e.target.value) })}
              placeholder="Cole o link do YouTube"
              className={input}
            />
          ) : null}

          {block.type === "file" ? (
            <div className="space-y-2">
              <UploadButton use="document" onDone={(url, file) => update(i, { ...block, url, name: block.name || file.name })} />
              <input value={block.name} onChange={(e) => update(i, { ...block, name: e.target.value })} placeholder="Nome visível" className={input} />
              <input value={block.url} onChange={(e) => update(i, { ...block, url: e.target.value })} placeholder="URL" className={input} />
              <input
                value={block.description ?? ""}
                onChange={(e) => update(i, { ...block, description: e.target.value })}
                placeholder="Descrição (opcional)"
                className={input}
              />
            </div>
          ) : null}

          {block.type === "embed" ? (
            <div className="space-y-2">
              <input value={block.url} onChange={(e) => update(i, { ...block, url: e.target.value })} placeholder="URL do embed" className={input} />
              <p className="text-xs text-muted-foreground">Permitidos: YouTube, Vimeo, Spotify, Google Docs/Drive, SoundCloud.</p>
            </div>
          ) : null}

          {block.type === "button" ? (
            <div className="space-y-2">
              <input value={block.label} onChange={(e) => update(i, { ...block, label: e.target.value })} placeholder="Texto do botão" className={input} />
              <input value={block.href} onChange={(e) => update(i, { ...block, href: e.target.value })} placeholder="Endereço" className={input} />
            </div>
          ) : null}

          {block.type === "callout" ? (
            <div className="space-y-2">
              <select
                value={block.variant}
                onChange={(e) => update(i, { ...block, variant: e.target.value as "info" | "aviso" | "destaque" })}
                className="rounded-lg border border-border bg-background px-2 py-2 text-sm"
                aria-label="Tipo de caixa"
              >
                <option value="info">Informação</option>
                <option value="aviso">Aviso</option>
                <option value="destaque">Destaque</option>
              </select>
              <input
                value={block.title ?? ""}
                onChange={(e) => update(i, { ...block, title: e.target.value })}
                placeholder="Título (opcional)"
                className={input}
              />
              <textarea rows={3} value={block.text} onChange={(e) => update(i, { ...block, text: e.target.value })} className={input} />
            </div>
          ) : null}
        </div>
      ))}

      <div className="rounded-xl border border-dashed border-border p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Plus size={16} className="text-primary" /> Adicionar bloco
        </p>
        <div className="flex flex-wrap gap-2">
          {NEW_BLOCKS.map((n) => (
            <button
              key={n.type}
              type="button"
              onClick={() => add(n.make())}
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary"
            >
              {n.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlockEditor;
