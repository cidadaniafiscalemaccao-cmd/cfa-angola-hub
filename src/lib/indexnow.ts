import { supabase } from "@/integrations/supabase/client";

/**
 * Submits URLs to the IndexNow protocol (Bing, Yandex, Seznam, Naver).
 * Pass full URLs under https://cfaangola-org.lovable.app.
 * Fire-and-forget — never blocks UI.
 */
export async function pingIndexNow(urls: string[]) {
  if (!urls?.length) return;
  try {
    await supabase.functions.invoke("indexnow-submit", { body: { urls } });
  } catch {
    // ignore — SEO ping is best-effort
  }
}

export const SITE_ORIGIN = "https://cfaangola-org.lovable.app";