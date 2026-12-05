/**
 * CFA Angola — Security regression script.
 * Runs in CI (and locally via `bunx tsx scripts/security-regression.ts`).
 * Fails the build when high-risk patterns appear in the codebase.
 */
import { readFileSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

const ROOT = process.cwd();
const FAILURES: string[] = [];

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".vite"]);

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      walk(p, files);
    } else {
      files.push(p);
    }
  }
  return files;
}

const allFiles = walk(ROOT);

// 1. Hard-coded secrets
const secretPatterns: Array<{ re: RegExp; label: string }> = [
  { re: /AKIA[0-9A-Z]{16}/, label: "AWS access key" },
  { re: /sk_live_[A-Za-z0-9]{20,}/, label: "Stripe live secret" },
  { re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, label: "private key block" },
  { re: /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, label: "JWT-shaped literal" },
];

for (const f of allFiles) {
  const ext = extname(f);
  if (![".ts", ".tsx", ".js", ".jsx", ".json", ".env", ".md", ".yml", ".yaml"].includes(ext)) continue;
  // skip auto-generated supabase client and types
  if (f.includes("integrations/supabase/types") || f.includes("integrations/supabase/client")) continue;
  // skip the lockfiles / env reference template
  if (f.endsWith("bun.lock") || f.endsWith("package-lock.json")) continue;
  let content = "";
  try { content = readFileSync(f, "utf8"); } catch { continue; }
  for (const { re, label } of secretPatterns) {
    if (re.test(content)) {
      // .env is allowed to contain Supabase publishable JWT — ignore VITE_SUPABASE_PUBLISHABLE_KEY line only
      if (f.endsWith(".env") && label === "JWT-shaped literal" && /VITE_SUPABASE_PUBLISHABLE_KEY/.test(content)) continue;
      FAILURES.push(`[secret] ${label} found in ${f}`);
    }
  }
}

// 2. dangerouslySetInnerHTML with non-literal input
for (const f of allFiles) {
  if (![".tsx", ".jsx", ".ts"].includes(extname(f))) continue;
  let content = "";
  try { content = readFileSync(f, "utf8"); } catch { continue; }
  const matches = content.matchAll(/dangerouslySetInnerHTML\s*=\s*\{\{\s*__html:\s*([^}]+)\}\}/g);
  for (const m of matches) {
    const arg = m[1].trim();
    // Allow JSON.stringify(...) (JSON-LD blocks) and plain string literals
    if (arg.startsWith("JSON.stringify") || /^["'`]/.test(arg)) continue;
    FAILURES.push(`[xss] dangerouslySetInnerHTML with dynamic input in ${f}: ${arg.slice(0, 80)}`);
  }
}

// 3. Supabase migrations sanity: every CREATE TABLE in public.* must have an ENABLE ROW LEVEL SECURITY
const migrationsDir = join(ROOT, "supabase", "migrations");
try {
  for (const f of readdirSync(migrationsDir)) {
    if (!f.endsWith(".sql")) continue;
    const p = join(migrationsDir, f);
    const sql = readFileSync(p, "utf8");
    const creates = [...sql.matchAll(/CREATE\s+TABLE\s+(IF\s+NOT\s+EXISTS\s+)?public\.([a-z_0-9]+)/gi)];
    for (const c of creates) {
      const table = c[2];
      const enableRe = new RegExp(`ALTER\\s+TABLE\\s+(public\\.)?${table}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, "i");
      if (!enableRe.test(sql)) {
        FAILURES.push(`[rls] migration ${f} creates public.${table} without ENABLE ROW LEVEL SECURITY`);
      }
    }
    // Block USING (true) on tables that aren't whitelisted public-read
    const usingTrue = [...sql.matchAll(/CREATE\s+POLICY[^;]+ON\s+public\.([a-z_0-9]+)[^;]+USING\s*\(\s*true\s*\)/gi)];
    const allowedPublicRead = new Set(["transparency_documents", "gallery_items", "impact_counters"]);
    for (const u of usingTrue) {
      if (!allowedPublicRead.has(u[1])) {
        FAILURES.push(`[rls] migration ${f} uses USING (true) on non-public table public.${u[1]}`);
      }
    }
  }
} catch {
  // migrations dir may not exist
}

if (FAILURES.length > 0) {
  console.error("\n❌ Security regression failures:\n");
  for (const f of FAILURES) console.error("  - " + f);
  console.error(`\nTotal: ${FAILURES.length} issue(s).`);
  process.exit(1);
}
console.log("✅ Security regression: no high-risk patterns detected.");