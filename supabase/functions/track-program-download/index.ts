import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function detectFamily(ua: string): string {
  const s = ua.toLowerCase();
  if (!s) return "Unknown";
  if (/bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot/.test(s)) return "Bot";
  if (/ipad|tablet|playbook|silk|kindle/.test(s)) return "Tablet";
  if (/mobi|android|iphone|ipod|blackberry|iemobile|opera mini/.test(s)) return "Mobile";
  return "Desktop";
}

function sanitizeReferrer(ref: string | undefined | null): string | null {
  if (!ref || typeof ref !== "string") return null;
  try {
    if (ref.startsWith("/")) return ref.slice(0, 200);
    const u = new URL(ref);
    return `${u.origin}${u.pathname}`.slice(0, 200);
  } catch {
    return null;
  }
}

async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const program_id = typeof body.program_id === "string" ? body.program_id.slice(0, 60) : "workshop-2026";
    const referrer = sanitizeReferrer(body.referrer);
    const locale = typeof body.locale === "string" ? body.locale.slice(0, 8) : null;

    const ua = req.headers.get("user-agent") || "";
    const family = detectFamily(ua);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    const salt = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "cfa-static-salt";
    const ip_hash = await hashIp(ip, salt);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    // Rate limit: same ip cannot register more than 30 downloads/hour
    const windowHour = new Date();
    windowHour.setMinutes(0, 0, 0);
    const { data: rl } = await supabase
      .from("rate_limits")
      .select("hits")
      .eq("bucket", "program_download")
      .eq("ip_address", ip_hash)
      .eq("window_hour", windowHour.toISOString())
      .maybeSingle();

    if (rl && rl.hits >= 30) {
      return new Response(JSON.stringify({ ok: false, throttled: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase.from("rate_limits").upsert(
      {
        bucket: "program_download",
        ip_address: ip_hash,
        window_hour: windowHour.toISOString(),
        hits: (rl?.hits || 0) + 1,
      },
      { onConflict: "bucket,ip_address,window_hour" }
    );

    await supabase.from("program_downloads").insert({
      program_id,
      ip_hash,
      user_agent_family: family,
      referrer,
      locale,
    });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});