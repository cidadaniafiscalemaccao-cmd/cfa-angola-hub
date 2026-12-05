# Validação de indexação + navegação mais rápida

## 1. Validação (auditoria, sem alterações se estiver correcto)
- Confirmar que `public/sitemap.xml` e `scripts/generate-sitemap.ts` contêm apenas rotas públicas (20 entradas actuais) e nenhuma rota `/gestao*`, `/tax-quest` ou `*`.
- Confirmar que todas as rotas em `src/App.tsx` que não devem ser indexadas estão fora do sitemap e bloqueadas em `public/robots.txt`.
- Confirmar `noindex, nofollow` em: `/gestao` (AdminLogin), `/gestao/*` (AdminLayout), `/gestao/redefinir-senha`, `/tax-quest`.
- Acrescentar um teste automático (`src/test/seo-routes.test.ts`) que falha se: uma rota `/gestao` ou `/tax-quest` entrar no sitemap; uma rota pública do App ficar fora do sitemap; ou o robots.txt perder os `Disallow`.

## 2. Navegação mais rápida
- **Prefetch de rotas**: pré-carregar o chunk da página ao passar o rato / focar num link do menu e rodapé (mapa rota → `import()`), para a página já estar em memória no clique.
- **Preload em idle**: depois do carregamento da home, pré-carregar em segundo plano as rotas mais visitadas (Sobre, Áreas, Projectos, Contacto) com `requestIdleCallback`.
- **Scroll ao topo instantâneo** em cada mudança de rota, preservando posição no voltar/avançar do browser.
- **Chunks mais leves**: agrupar vendors (react, framer-motion, recharts, supabase) em `vite.config.ts` para o primeiro carregamento descer e as navegações reutilizarem cache.
- **Imagens**: `loading="lazy"` + `decoding="async"` e dimensões explícitas nas imagens abaixo da dobra (galeria, organigrama) para eliminar saltos de layout.
- **Fontes**: `preconnect` e `font-display: swap` garantidos para Agbalumo/Merriweather/Source Sans 3.
- Manter o fallback de `Suspense` leve para não haver "flash" branco entre páginas.

## Notas técnicas
- Novo utilitário `src/lib/routePrefetch.ts` com o mapa de rotas e `prefetchRoute(path)`; usado por `Navbar`, `Footer` e `NavLink`.
- Novo componente `ScrollToTop` dentro do `BrowserRouter` em `src/App.tsx`.
- Sem mudanças de conteúdo, design ou backend.
