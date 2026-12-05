// Lightweight Google reCAPTCHA v3 loader.
// Site key is fetched once from the get-public-config edge function (publishable value).
import { supabase } from "@/integrations/supabase/client";

let SITE_KEY = "";
let siteKeyPromise: Promise<string> | null = null;

async function ensureSiteKey(): Promise<string> {
  if (SITE_KEY) return SITE_KEY;
  if (siteKeyPromise) return siteKeyPromise;
  siteKeyPromise = (async () => {
    try {
      const { data } = await supabase.functions.invoke("get-public-config", { body: {} });
      SITE_KEY = (data && data.recaptcha_site_key) || "";
    } catch {
      SITE_KEY = "";
    }
    return SITE_KEY;
  })();
  return siteKeyPromise;
}

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

let loadPromise: Promise<void> | null = null;

function loadScript(key: string): Promise<void> {
  if (!key) return Promise.resolve();
  if (typeof window === "undefined") return Promise.resolve();
  if (window.grecaptcha) return Promise.resolve();
  if (loadPromise) return loadPromise;
  loadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(key)}`;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("recaptcha load failed"));
    document.head.appendChild(s);
  });
  return loadPromise;
}

export async function getRecaptchaToken(action: string): Promise<string | null> {
  const key = await ensureSiteKey();
  if (!key) return null;
  await loadScript(key);
  return new Promise((resolve) => {
    if (!window.grecaptcha) return resolve(null);
    window.grecaptcha.ready(async () => {
      try {
        const token = await window.grecaptcha!.execute(key, { action });
        resolve(token);
      } catch {
        resolve(null);
      }
    });
  });
}