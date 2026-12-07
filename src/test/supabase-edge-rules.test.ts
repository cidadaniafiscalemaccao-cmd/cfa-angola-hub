import { describe, expect, it } from "vitest";
import { getRecaptchaSiteKey } from "../../supabase/functions/get-public-config/config";
import { ALLOWED_EVENTS } from "../../supabase/functions/log-security-event/event-types";
import { groupValidIndexNowUrls } from "../../supabase/functions/indexnow-submit/validation";

describe("IndexNow host validation", () => {
  it("accepts cfaangola.org, Vercel subdomains, and the Lovable app host", () => {
    const groups = groupValidIndexNowUrls([
      "https://cfaangola.org/noticias",
      "https://cfa-preview.vercel.app/artigo",
      "https://cfaangola-org.lovable.app/blog",
    ]);

    expect([...groups.keys()]).toEqual([
      "cfaangola.org",
      "cfa-preview.vercel.app",
      "cfaangola-org.lovable.app",
    ]);
  });

  it("rejects lookalike domains, non-HTTPS URLs, and the Vercel apex", () => {
    const groups = groupValidIndexNowUrls([
      "https://cfaangola.org.attacker.example/path",
      "http://cfaangola.org/path",
      "https://vercel.app/path",
    ]);

    expect(groups.size).toBe(0);
  });
});

describe("security event validation", () => {
  it("allows both password reset event names sent by the frontend", () => {
    expect(ALLOWED_EVENTS.has("password_reset")).toBe(true);
    expect(ALLOWED_EVENTS.has("password_reset_requested")).toBe(true);
  });
});

describe("public reCAPTCHA config", () => {
  it("reads either supported site-key variable and prefers RECAPTCHA_SITE_KEY", () => {
    expect(getRecaptchaSiteKey((name) => name === "RECAPTCHA_SITE_KEY" ? "primary-key" : undefined))
      .toBe("primary-key");
    expect(getRecaptchaSiteKey((name) => name === "VITE_RECAPTCHA_SITE_KEY" ? "vite-key" : undefined))
      .toBe("vite-key");
  });
});