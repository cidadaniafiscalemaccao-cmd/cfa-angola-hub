import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

const read = (p: string) => readFileSync(resolve(p), "utf8");

const sitemap = read("public/sitemap.xml");
const robots = read("public/robots.txt");
const appSource = read("src/App.tsx");

const sitemapPaths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)?<\/loc>/g)].map(
  (m) => m[1] ?? "/",
);

const appPaths = [...appSource.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]);

// Routes that must never be indexed nor listed in the sitemap.
// Dynamic ":param" routes are listed per row by the generator, not as patterns.
const NON_INDEXABLE = (p: string) =>
  p === "*" ||
  p.includes(":") ||
  p.startsWith("/gestao") ||
  p.startsWith("/tax-quest") ||
  ["/blog/guardados", "/blog/entrar", "/blog/redefinir-senha", "/blog/pesquisa"].includes(p);

describe("sitemap only contains indexable routes", () => {
  it("lists at least the known public routes", () => {
    expect(sitemapPaths.length).toBeGreaterThan(10);
  });

  it("excludes every /gestao*, /tax-quest and wildcard route", () => {
    expect(sitemapPaths.filter(NON_INDEXABLE)).toEqual([]);
  });

  it("has no duplicate entries", () => {
    expect(new Set(sitemapPaths).size).toBe(sitemapPaths.length);
  });

  it("includes every public route declared in App.tsx", () => {
    const publicPaths = appPaths.filter((p) => !NON_INDEXABLE(p));
    const missing = publicPaths.filter((p) => !sitemapPaths.includes(p === "/" ? "/" : p));
    expect(missing).toEqual([]);
  });
});

describe("robots.txt blocks non-indexable routes", () => {
  it("disallows /gestao and /tax-quest for all crawlers", () => {
    expect(robots).toMatch(/User-agent: \*/);
    const wildcardBlock = robots.split(/User-agent: \*/)[1] ?? "";
    expect(wildcardBlock).toMatch(/Disallow: \/gestao/);
    expect(wildcardBlock).toMatch(/Disallow: \/tax-quest/);
  });

  it("still allows public crawling and declares the sitemap", () => {
    expect(robots).toMatch(/Allow: \//);
    expect(robots).toMatch(/Sitemap: https:\/\/cfaangola-org\.lovable\.app\/sitemap\.xml/);
  });
});

describe("admin and gated routes carry noindex", () => {
  it("admin login, admin layout, reset password and tax-quest set noindex", () => {
    expect(read("src/pages/AdminLogin.tsx")).toMatch(/noindex/);
    expect(read("src/components/AdminLayout.tsx")).toMatch(/noindex/);
    expect(read("src/pages/AdminResetPassword.tsx")).toMatch(/noindex/);
    expect(read("src/pages/TaxQuestGate.tsx")).toMatch(/noindex/);
  });
});
