import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_EVENTS = new Set([
  "login_failed",
  "login_success",
  "admin_route_access",
  "admin_route_blocked",
  "brute_force_lockout",
  "form_submission",
  "form_blocked",
  "recaptcha_failed",
  "rate_limit_exceeded",
]);

const ALLOWED_SEVERITY = new Set(["info", "warning", "critical"]);

function escapeHtml(value: unknown): string {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendAlertEmail(payload: {
  event_type: string;
  severity: string;
  ip_address?: string;
  user_agent?: string;
  route?: string;
  metadata?: Record<string, unknown>;
}) {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "CFA Segurança <onboarding@resend.dev>",
        to: ["cidadaniafiscalemaccao@gmail.com"],
        subject: `[CFA Segurança] ${escapeHtml(payload.severity.toUpperCase())} — ${escapeHtml(payload.event_type)}`,
        html: `<div style="font-family:sans-serif;max-width:600px;padding:20px;">
          <h2 style="color:#1a3a5c;">Alerta de Segurança</h2>
          <p><b>Tipo:</b> ${escapeHtml(payload.event_type)}</p>
          <p><b>Severidade:</b> ${escapeHtml(payload.severity)}</p>
          <p><b>IP:</b> ${escapeHtml(payload.ip_address)}</p>
          <p><b>Rota:</b> ${escapeHtml(payload.route)}</p>
          <p><b>User-Agent:</b> ${escapeHtml(payload.user_agent)}</p>
          <pre style="background:#f5f5f5;padding:8px;border-radius:6px;font-size:12px;">${escapeHtml(JSON.stringify(payload.metadata ?? {}, null, 2))}</pre>
        </div>`,
      }),
    });
  } catch (e) {
    console.error("alert email failed", e);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const event_type = String(body.event_type ?? "").slice(0, 64);
    const severity = String(body.severity ?? "info");
    const route = body.route ? String(body.route).slice(0, 200) : null;
    const metadata = (body.metadata && typeof body.metadata === "object") ? body.metadata : {};

    if (!ALLOWED_EVENTS.has(event_type) || !ALLOWED_SEVERITY.has(severity)) {
      return new Response(JSON.stringify({ error: "Invalid event" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    const ua = (req.headers.get("user-agent") || "").slice(0, 500);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    await supabase.from("security_events").insert({
      event_type,
      severity,
      ip_address: ip,
      user_agent: ua,
      route,
      metadata,
    });

    // Alerta por email para eventos críticos ou brute-force
    if (severity === "critical" || event_type === "brute_force_lockout") {
      await sendAlertEmail({ event_type, severity, ip_address: ip, user_agent: ua, route: route ?? undefined, metadata });
    }

    // Alerta agregado: ≥3 logins falhados em 10 min do mesmo IP
    if (event_type === "login_failed") {
      const since = new Date(Date.now() - 10 * 60_000).toISOString();
      const { count } = await supabase
        .from("security_events")
        .select("*", { count: "exact", head: true })
        .eq("event_type", "login_failed")
        .eq("ip_address", ip)
        .gte("created_at", since);
      if ((count ?? 0) >= 3) {
        await sendAlertEmail({
          event_type: "login_failed_burst",
          severity: "warning",
          ip_address: ip,
          user_agent: ua,
          route: route ?? undefined,
          metadata: { count, window_min: 10 },
        });
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "internal" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});