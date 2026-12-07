const ALLOWED_EXACT_HOSTS = new Set([
  "cfaangola.org",
  "cfaangola-org.lovable.app",
]);

function isAllowedHost(host: string): boolean {
  return ALLOWED_EXACT_HOSTS.has(host) || (host.endsWith(".vercel.app") && host !== "vercel.app");
}

export function groupValidIndexNowUrls(value: unknown): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  if (!Array.isArray(value)) return groups;

  for (const candidate of value) {
    if (typeof candidate !== "string") continue;

    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase();
      if (
        parsed.protocol !== "https:" ||
        parsed.port !== "" ||
        parsed.username !== "" ||
        parsed.password !== "" ||
        !isAllowedHost(host)
      ) {
        continue;
      }

      const urls = groups.get(host) ?? [];
      urls.push(parsed.href);
      groups.set(host, urls);
    } catch {
      continue;
    }
  }

  return groups;
}