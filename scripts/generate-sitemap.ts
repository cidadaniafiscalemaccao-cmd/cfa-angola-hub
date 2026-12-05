// Runs before vite dev and vite build (predev/prebuild). Writes public/sitemap.xml.
import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = process.env.VITE_SITE_URL?.trim().replace(/\/+$/, "") || "https://cfaangola.org";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/sobre", changefreq: "monthly", priority: "0.9" },
  { path: "/areas", changefreq: "monthly", priority: "0.8" },
  { path: "/como-funciona", changefreq: "monthly", priority: "0.8" },
  { path: "/projectos", changefreq: "monthly", priority: "0.8" },
  { path: "/impacto", changefreq: "monthly", priority: "0.8" },
  { path: "/galeria", changefreq: "weekly", priority: "0.7" },
  { path: "/conteudo", changefreq: "monthly", priority: "0.7" },
  { path: "/conteudo/guia-iva", changefreq: "monthly", priority: "0.8" },
  { path: "/transparencia", changefreq: "monthly", priority: "0.7" },
  { path: "/apoie", changefreq: "monthly", priority: "0.7" },
  { path: "/contacto", changefreq: "monthly", priority: "0.7" },
  { path: "/recursos", changefreq: "monthly", priority: "0.6" },
  { path: "/links-uteis", changefreq: "monthly", priority: "0.8" },
  { path: "/organigrama", changefreq: "monthly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/workshop-educacao-fiscal-cidadania-jovem", changefreq: "weekly", priority: "0.9" },
  { path: "/privacidade", changefreq: "yearly", priority: "0.3" },
  { path: "/cookies", changefreq: "yearly", priority: "0.3" },
  { path: "/termos", changefreq: "yearly", priority: "0.3" },
];

function build(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`,
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

// Public (publishable) backend credentials — only reads content visible to visitors.
const API = "https://qatkcempdgdluczoyyqu.supabase.co/rest/v1";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhdGtjZW1wZGdkbHVjem95eXF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4MDc2NjIsImV4cCI6MjA4NzM4MzY2Mn0.1cV0_NCHuBFozGKScmU7F84_dg81fXsQOxe7dkVLyPg";

async function get<T>(q: string): Promise<T[]> {
  try {
    const r = await fetch(`${API}/${q}`, { headers: { apikey: KEY } });
    return r.ok ? ((await r.json()) as T[]) : [];
  } catch {
    return [];
  }
}

async function blogEntries(): Promise<SitemapEntry[]> {
  const out: SitemapEntry[] = [
    { path: "/blog", changefreq: "daily", priority: "0.9" },
    { path: "/blog/autores", changefreq: "weekly", priority: "0.6" },
    { path: "/blog/honras", changefreq: "monthly", priority: "0.5" },
  ];
  const [posts, cats, tags, authors] = await Promise.all([
    get<{ slug: string; published_at: string | null; content_updated_at: string | null }>(
      "blog_posts?select=slug,published_at,content_updated_at&status=in.(publicado,actualizado)",
    ),
    get<{ slug: string }>("blog_categories?select=slug"),
    get<{ slug: string }>("blog_tags?select=slug"),
    get<{ slug: string }>("blog_authors?select=slug&visible=eq.true"),
  ]);
  for (const p of posts) {
    const d = p.content_updated_at ?? p.published_at;
    out.push({ path: `/blog/${p.slug}`, lastmod: d ? d.slice(0, 10) : undefined, changefreq: "monthly", priority: "0.8" });
  }
  cats.forEach((c) => out.push({ path: `/blog/categoria/${c.slug}`, changefreq: "weekly", priority: "0.6" }));
  tags.forEach((t) => out.push({ path: `/blog/tag/${t.slug}`, changefreq: "weekly", priority: "0.4" }));
  authors.forEach((a) => out.push({ path: `/blog/autores/${a.slug}`, changefreq: "monthly", priority: "0.5" }));
  return out;
}

const all = [...entries, ...(await blogEntries())];
writeFileSync(resolve("public/sitemap.xml"), build(all));
console.log(`sitemap.xml written (${all.length} entries)`);