import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const HOST = "cfaangola-org.lovable.app";
const KEY = "2a9b4b56c3634412ab4bd7547eeeaf10";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const urls: string[] = Array.isArray(body.urls) ? body.urls : [];
    if (urls.length === 0) {
      return new Response(JSON.stringify({ error: "urls array required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const valid = urls.filter((u) => typeof u === "string" && u.startsWith(`https://${HOST}`));
    if (valid.length === 0) {
      return new Response(JSON.stringify({ error: "no valid urls for host" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: valid };

    const endpoints = [
      "https://api.indexnow.org/IndexNow",
      "https://www.bing.com/indexnow",
      "https://yandex.com/indexnow",
    ];

    const results = await Promise.all(
      endpoints.map(async (url) => {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: JSON.stringify(payload),
          });
          return { url, status: res.status };
        } catch (e) {
          return { url, error: (e as Error).message };
        }
      }),
    );

    return new Response(JSON.stringify({ submitted: valid.length, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});