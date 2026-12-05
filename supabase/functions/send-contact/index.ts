import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RATE_LIMIT_HOURLY = 3;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function checkRateLimit(supabase: any, ip: string): Promise<boolean> {
  const windowHour = new Date();
  windowHour.setMinutes(0, 0, 0);
  const window_hour = windowHour.toISOString();

  // Upsert+increment via two-step: try insert; if conflict, increment.
  const { error: insertErr } = await supabase
    .from("rate_limits")
    .insert({ bucket: "contact", ip_address: ip, window_hour, hits: 1 });

  if (insertErr) {
    // assume duplicate — fetch current count and increment
    const { data: row } = await supabase
      .from("rate_limits")
      .select("id, hits")
      .eq("bucket", "contact")
      .eq("ip_address", ip)
      .eq("window_hour", window_hour)
      .maybeSingle();
    if (row) {
      const newHits = (row.hits ?? 0) + 1;
      await supabase.from("rate_limits").update({ hits: newHits }).eq("id", row.id);
      if (newHits > RATE_LIMIT_HOURLY) return true;
    }
  }
  return false;
}

async function verifyRecaptcha(token: string, ip: string): Promise<{ ok: boolean; score?: number; reason?: string }> {
  const secret = Deno.env.get("RECAPTCHA_SECRET");
  if (!secret) return { ok: true, reason: "recaptcha_not_configured" }; // fail-open until secret is configured
  try {
    const form = new URLSearchParams({ secret, response: token, remoteip: ip });
    const r = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const j = await r.json();
    console.log("recaptcha result", JSON.stringify({ success: j.success, score: j.score, codes: j["error-codes"], host: j.hostname }));
    if (!j.success) return { ok: false, reason: "recaptcha_failed" };
    if (typeof j.score === "number" && j.score < 0.5) return { ok: false, score: j.score, reason: "low_score" };
    return { ok: true, score: j.score };
  } catch (e) {
    console.error("recaptcha verify error", e);
    return { ok: false, reason: "recaptcha_error" };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (await checkRateLimit(supabase, clientIp)) {
      return new Response(
        JSON.stringify({ error: "Demasiados pedidos. Tente novamente mais tarde." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { name, email, subject, message, newsletter, _hp, recaptcha_token } = await req.json();

    // Honeypot check
    if (_hp) {
      return new Response(
        JSON.stringify({ success: true, message: "Mensagem enviada com sucesso!" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // reCAPTCHA v3 verification (only enforced when secret configured)
    if (Deno.env.get("RECAPTCHA_SECRET")) {
      if (!recaptcha_token || typeof recaptcha_token !== "string") {
        return new Response(JSON.stringify({ error: "Verificação anti-bot em falta." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const captcha = await verifyRecaptcha(recaptcha_token, clientIp);
      if (!captcha.ok) {
        return new Response(JSON.stringify({ error: "Verificação anti-bot falhou. Actualize a página e tente novamente." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Validation
    if (!name || !email || !subject || !message) {
      return new Response(
        JSON.stringify({ error: "Todos os campos obrigatórios devem ser preenchidos." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof name !== "string" || name.length > 100) {
      return new Response(
        JSON.stringify({ error: "Nome inválido." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 255) {
      return new Response(
        JSON.stringify({ error: "Email inválido." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof subject !== "string" || subject.length > 200) {
      return new Response(
        JSON.stringify({ error: "Assunto inválido." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof message !== "string" || message.length > 2000) {
      return new Response(
        JSON.stringify({ error: "Mensagem inválida." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { error: dbError } = await supabase.from("contact_submissions").insert({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      newsletter: !!newsletter,
    });

    if (dbError) {
      console.error("DB insert error:", dbError);
      return new Response(
        JSON.stringify({ error: "Erro ao guardar mensagem." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Send email notification via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "CFA Contacto <onboarding@resend.dev>",
            to: ["cidadaniafiscalemaccao@gmail.com"],
            subject: `[CFA Contacto] ${subject.trim()}`,
            html: `
              <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;">
                <h2 style="color:#1a3a5c;">Nova mensagem de contacto</h2>
                <table style="width:100%;border-collapse:collapse;">
                  <tr><td style="padding:8px 0;font-weight:bold;color:#555;">Nome:</td><td style="padding:8px 0;">${escapeHtml(name.trim())}</td></tr>
                  <tr><td style="padding:8px 0;font-weight:bold;color:#555;">Email:</td><td style="padding:8px 0;"><a href="mailto:${encodeURIComponent(email.trim())}">${escapeHtml(email.trim())}</a></td></tr>
                  <tr><td style="padding:8px 0;font-weight:bold;color:#555;">Assunto:</td><td style="padding:8px 0;">${escapeHtml(subject.trim())}</td></tr>
                  <tr><td style="padding:8px 0;font-weight:bold;color:#555;">Newsletter:</td><td style="padding:8px 0;">${newsletter ? "Sim" : "Não"}</td></tr>
                </table>
                <hr style="margin:16px 0;border:none;border-top:1px solid #eee;" />
                <p style="color:#333;line-height:1.6;">${escapeHtml(message.trim()).replace(/\n/g, "<br/>")}</p>
                <hr style="margin:16px 0;border:none;border-top:1px solid #eee;" />
                <p style="font-size:12px;color:#999;">Email enviado automaticamente pelo formulário de contacto do site CFA.</p>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error("Resend email error:", emailErr);
        // Don't fail the request if email fails
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: "Mensagem enviada com sucesso!" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
