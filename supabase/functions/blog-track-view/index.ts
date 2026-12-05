import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const WINDOW_HOURS = 6;

async function sha256(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let payload: { post_id?: unknown; referrer?: unknown; locale?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Corpo inválido" }, 400);
  }

  const postId = typeof payload.post_id === "string" ? payload.post_id : "";
  if (!/^[0-9a-f-]{36}$/i.test(postId)) return json({ error: "post_id inválido" }, 400);

  const referrer = typeof payload.referrer === "string" ? payload.referrer.slice(0, 300) : null;
  const locale = typeof payload.locale === "string" ? payload.locale.slice(0, 20) : null;

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("cf-connecting-ip") ??
    "unknown";
  const sessionHash = await sha256(`${ip}|${req.headers.get("user-agent") ?? ""}|${postId}`);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // Only count published/updated posts.
  const { data: post } = await supabase
    .from("blog_posts")
    .select("id, status")
    .eq("id", postId)
    .maybeSingle();
  if (!post || !["publicado", "actualizado"].includes(post.status)) {
    return json({ counted: false }, 200);
  }

  const since = new Date(Date.now() - WINDOW_HOURS * 3600 * 1000).toISOString();
  const { count: recent } = await supabase
    .from("blog_views")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("session_hash", sessionHash)
    .gte("created_at", since);

  if ((recent ?? 0) > 0) return json({ counted: false }, 200);

  await supabase.from("blog_views").insert({
    post_id: postId,
    session_hash: sessionHash,
    referrer,
    locale,
  });

  const [{ count: total }, { data: distinct }] = await Promise.all([
    supabase.from("blog_views").select("id", { count: "exact", head: true }).eq("post_id", postId),
    supabase.from("blog_views").select("session_hash").eq("post_id", postId).limit(50000),
  ]);

  const unique = new Set((distinct ?? []).map((r) => r.session_hash)).size;

  await supabase
    .from("blog_posts")
    .update({ view_count: total ?? 0, unique_view_count: unique })
    .eq("id", postId);

  return json({ counted: true, views: total ?? 0, unique });
});
