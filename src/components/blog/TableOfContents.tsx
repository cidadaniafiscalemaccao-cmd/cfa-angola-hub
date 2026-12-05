import { useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { PostContent, headings } from "@/lib/blog";

/** Automatic index, shown only for longer articles. Collapsible on mobile. */
const TableOfContents = ({ content }: { content: PostContent }) => {
  const items = headings(content);
  const [open, setOpen] = useState(true);
  if (items.length < 3) return null;

  return (
    <nav aria-label="Índice do artigo" className="my-8 rounded-xl border border-border bg-muted/40 p-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left font-heading font-bold text-foreground"
      >
        <span className="flex items-center gap-2">
          <List size={18} className="text-primary" /> Neste artigo
        </span>
        <ChevronDown size={18} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <ol className="mt-3 space-y-2 text-sm">
          {items.map((h) => (
            <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
              <a href={`#${h.id}`} className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      ) : null}
    </nav>
  );
};

export default TableOfContents;
