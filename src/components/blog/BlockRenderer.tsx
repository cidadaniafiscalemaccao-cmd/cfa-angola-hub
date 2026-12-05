import { Block, PostContent, isAllowedEmbed } from "@/lib/blog";
import { AlertTriangle, Download, Info, Sparkles } from "lucide-react";

const calloutStyles = {
  info: { icon: Info, cls: "border-primary/30 bg-primary/5 text-foreground" },
  aviso: { icon: AlertTriangle, cls: "border-destructive/30 bg-destructive/5 text-foreground" },
  destaque: { icon: Sparkles, cls: "border-accent/40 bg-accent/10 text-foreground" },
} as const;

const Figure = ({ caption, children }: { caption?: string; children: React.ReactNode }) => (
  <figure className="my-8">
    {children}
    {caption ? (
      <figcaption className="mt-2 text-center text-sm text-muted-foreground">{caption}</figcaption>
    ) : null}
  </figure>
);

const One = ({ block, id }: { block: Block; id: string }) => {
  switch (block.type) {
    case "heading": {
      const Tag = block.level === 2 ? "h2" : "h3";
      return (
        <Tag
          id={id}
          className={`font-heading scroll-mt-28 font-bold text-foreground ${
            block.level === 2 ? "mt-10 mb-4 text-2xl md:text-3xl" : "mt-8 mb-3 text-xl md:text-2xl"
          }`}
        >
          {block.text}
        </Tag>
      );
    }
    case "paragraph":
      return <p className="my-5 text-[1.0625rem] leading-8 text-foreground/90">{block.text}</p>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`my-5 space-y-2 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item, i) => (
            <li key={i} className="leading-7 text-foreground/90">
              {item}
            </li>
          ))}
        </Tag>
      );
    }
    case "quote":
      return (
        <blockquote className="my-8 border-l-4 border-primary bg-muted/50 px-6 py-4 italic text-foreground">
          <p className="leading-8">{block.text}</p>
          {block.cite ? <cite className="mt-2 block text-sm not-italic text-muted-foreground">— {block.cite}</cite> : null}
        </blockquote>
      );
    case "table":
      return (
        <div className="my-8 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            {block.header && block.rows.length > 0 ? (
              <thead className="bg-muted">
                <tr>
                  {block.rows[0].map((cell, i) => (
                    <th key={i} className="px-4 py-3 text-left font-semibold text-foreground">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {(block.header ? block.rows.slice(1) : block.rows).map((row, r) => (
                <tr key={r} className="border-t border-border">
                  {row.map((cell, c) => (
                    <td key={c} className="px-4 py-3 text-foreground/90">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "image":
      return (
        <Figure caption={block.caption}>
          <img
            src={block.url}
            alt={block.alt}
            loading="lazy"
            decoding="async"
            className="w-full rounded-xl border border-border"
          />
        </Figure>
      );
    case "gallery":
      return (
        <Figure>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {block.images.map((img, i) => (
              <img
                key={i}
                src={img.url}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full rounded-lg border border-border object-cover"
              />
            ))}
          </div>
        </Figure>
      );
    case "video":
      return (
        <Figure caption={block.caption}>
          <video src={block.url} controls preload="metadata" className="w-full rounded-xl border border-border" />
        </Figure>
      );
    case "youtube":
      return (
        <Figure caption={block.caption}>
          <div className="aspect-video overflow-hidden rounded-xl border border-border">
            <iframe
              src={`https://www.youtube.com/embed/${block.videoId}`}
              title={block.caption ?? "Vídeo"}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </Figure>
      );
    case "audio":
      return (
        <Figure caption={block.caption}>
          <audio src={block.url} controls preload="none" className="w-full" />
        </Figure>
      );
    case "file":
      return (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          className="my-6 flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Download size={18} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-foreground">{block.name}</span>
            {block.description ? (
              <span className="block truncate text-sm text-muted-foreground">{block.description}</span>
            ) : null}
          </span>
        </a>
      );
    case "embed":
      if (!isAllowedEmbed(block.url)) return null;
      return (
        <Figure caption={block.caption}>
          <div className="aspect-video overflow-hidden rounded-xl border border-border">
            <iframe src={block.url} title={block.caption ?? "Conteúdo incorporado"} loading="lazy" className="h-full w-full" />
          </div>
        </Figure>
      );
    case "button":
      return (
        <div className="my-8 text-center">
          <a
            href={block.href}
            target={block.href.startsWith("http") ? "_blank" : undefined}
            rel={block.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {block.label}
          </a>
        </div>
      );
    case "callout": {
      const { icon: Icon, cls } = calloutStyles[block.variant];
      return (
        <div className={`my-8 flex gap-3 rounded-xl border p-5 ${cls}`}>
          <Icon size={20} className="mt-0.5 shrink-0" />
          <div>
            {block.title ? <p className="font-heading font-bold">{block.title}</p> : null}
            <p className="leading-7">{block.text}</p>
          </div>
        </div>
      );
    }
    default:
      return null;
  }
};

const BlockRenderer = ({ content }: { content: PostContent }) => (
  <div className="max-w-none">
    {content.blocks.map((block, i) => (
      <One key={i} block={block} id={`sec-${i}`} />
    ))}
  </div>
);

export default BlockRenderer;
