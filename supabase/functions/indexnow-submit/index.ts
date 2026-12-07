import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { groupValidIndexNowUrls } from "./validation.ts";

const KEY = "2a9b4b56c3634412ab4bd7547eeeaf10";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const urls = Array.isArray(body.urls) ? body.urls : [];
    if (urls.length === 0) {
      return new Response(JSON.stringify({ error: "urls array required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const urlGroups = groupValidIndexNowUrls(urls);
    if (urlGroups.size === 0) {
      return new Response(JSON.stringify({ error: "no valid urls for allowed hosts" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const endpoints = [
      "https://api.indexnow.org/IndexNow",
      "https://www.bing.com/indexnow",
      "https://yandex.com/indexnow",
    ];

    const results = await Promise.all(
      [...urlGroups.entries()].flatMap(([host, valid]) =>
        endpoints.map(async (url) => {
          const payload = {
            host,
            key: KEY,
            keyLocation: `https://${host}/${KEY}.txt`,
            urlList: valid,
          };
          try {
            const res = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json; charset=utf-8" },
              body: JSON.stringify(payload),
            });
            return { host, url, status: res.status };
          } catch (e) {
            return { host, url, error: (e as Error).message };
          }
        }),
      ),
    );

    const submitted = [...urlGroups.values()].reduce((total, urls) => total + urls.length, 0);

    return new Response(JSON.stringify({ submitted, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});