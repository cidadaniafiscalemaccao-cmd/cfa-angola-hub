// Central map of public route -> lazy chunk loader.
// Used by React.lazy in App.tsx AND by hover/idle prefetching so both share the
// same module promise (Vite/ESM caches it), making navigation feel instant.

export type RouteLoader = () => Promise<{ default: React.ComponentType<unknown> }>;

export const routeLoaders: Record<string, RouteLoader> = {
  "/sobre": () => import("@/pages/About"),
  "/areas": () => import("@/pages/AreasOfAction"),
  "/como-funciona": () => import("@/pages/HowItWorks"),
  "/projectos": () => import("@/pages/Projects"),
  "/impacto": () => import("@/pages/Impact"),
  "/conteudo": () => import("@/pages/ContentPage"),
  "/conteudo/guia-iva": () => import("@/pages/GuiaIva"),
  "/transparencia": () => import("@/pages/Transparency"),
  "/apoie": () => import("@/pages/SupportUs"),
  "/contacto": () => import("@/pages/Contact"),
  "/galeria": () => import("@/pages/Gallery"),
  "/organigrama": () => import("@/pages/Organigrama"),
  "/recursos": () => import("@/pages/Resources"),
  "/links-uteis": () => import("@/pages/UsefulLinks"),
  "/privacidade": () => import("@/pages/PrivacyPolicy"),
  "/cookies": () => import("@/pages/CookiePolicy"),
  "/termos": () => import("@/pages/TermsOfUse"),
  "/faq": () => import("@/pages/FAQ"),
  "/workshop-educacao-fiscal-cidadania-jovem": () => import("@/pages/WorkshopEducacaoFiscal"),
  "/blog": () => import("@/pages/Blog"),
  "/blog/autores": () => import("@/pages/BlogAuthors"),
  "/blog/honras": () => import("@/pages/BlogHonours"),
  "/blog/pesquisa": () => import("@/pages/BlogSearch"),
} as unknown as Record<string, RouteLoader>;

const started = new Set<string>();

/** Warm the chunk for a route (no-op if already requested or unknown). */
export function prefetchRoute(path: string) {
  if (started.has(path)) return;
  const loader = routeLoaders[path];
  if (!loader) return;
  started.add(path);
  loader().catch(() => started.delete(path));
}

/** Routes worth warming in the background right after first paint. */
const IDLE_ROUTES = ["/sobre", "/areas", "/projectos", "/contacto", "/blog"];

export function prefetchPopularRoutes() {
  const run = () => IDLE_ROUTES.forEach(prefetchRoute);
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void })
    .requestIdleCallback;
  if (typeof idle === "function") idle(run, { timeout: 3000 });
  else window.setTimeout(run, 2000);
}
