import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SITE = "https://cfaangola.org";

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data, error } = await supabase
    .from("blog_posts")
    .select("slug, title, excerpt, cover_url, published_at, content_updated_at, blog_categories(name), blog_authors(name)")
    .in("status", ["publicado", "actualizado"])
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(50);

  if (error) {
    return new Response("Feed indisponível", { status: 500, headers: corsHeaders });
  }

  const items = (data ?? [])
    .map((p: any) => {
      const link = `${SITE}/blog/${p.slug}`;
      const date = new Date(p.published_at ?? p.content_updated_at ?? Date.now()).toUTCString();
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${date}</pubDate>
      ${p.excerpt ? `<description>${esc(p.excerpt)}</description>` : ""}
      ${p.blog_authors?.name ? `<dc:creator>${esc(p.blog_authors.name)}</dc:creator>` : ""}
      ${p.blog_categories?.name ? `<category>${esc(p.blog_categories.name)}</category>` : ""}
      ${p.cover_url ? `<enclosure url="${esc(p.cover_url)}" type="image/jpeg" length="0" />` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog CFA — Cidadania Fiscal em Acção</title>
    <link>${SITE}/blog</link>
    <description>Artigos sobre educação fiscal, impostos e cidadania em Angola.</description>
    <language>pt-AO</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
});
