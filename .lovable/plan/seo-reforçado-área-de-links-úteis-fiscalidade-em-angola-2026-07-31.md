# SEO reforçado + Área de Links Úteis (Fiscalidade em Angola)

## Objectivo
1. Fazer o site aparecer em pesquisas genéricas como "cidadania fiscal", "fiscalidade", "educação fiscal Angola", "impostos em Angola", não só pelo nome da marca.
2. Criar uma nova área visualmente atractiva e inovadora com links úteis oficiais de fiscalidade.

## 1. Nova página `/links-uteis`
Página pública "Links Úteis — Fiscalidade em Angola" com:
- H1 optimizado: "Links Úteis de Fiscalidade em Angola" + parágrafo introdutório rico em palavras-chave (cidadania fiscal, legislação tributária, AGT, IRT, IVA, NIF).
- Grelha de cartões animados (hover elevado, gradiente institucional azul/verde/ouro, ícone por categoria, micro-animação de entrada em scroll), cada cartão com título, descrição curta explicando para que serve, domínio visível e ícone de link externo.
- Cartões:
  - Portal do Contribuinte — Legislação (`/legislacao`)
  - Portal do Contribuinte — Impostos e Taxas (`/impostos-e-taxas`)
  - Portal do Contribuinte (página inicial)
  - Ministério das Finanças (minfin.gov.ao)
  - LEX.AO — base de legislação angolana
- Agrupados em duas categorias: "Legislação e Impostos" e "Instituições Oficiais".
- Todos os links `target="_blank"` + `rel="noopener noreferrer"` com indicador visual (regra do projecto).
- Nota de isenção: links externos, conteúdo sob responsabilidade das entidades citadas.
- CTA final para `/conteudo` e `/faq` (ligação interna, ajuda SEO).

## 2. Integração no site
- Rota nova em `src/App.tsx`.
- Link no menu de navegação e na coluna "Institucional"/"Envolva-se" do rodapé.
- Bloco compacto na home (`Index.tsx`) com 3 links em destaque e "ver todos".
- Traduções pt/en/fr nos ficheiros de locales.

## 3. Reforço SEO temático (para além da marca)
- `PageSEO` da nova página: title/description focados em "fiscalidade", "legislação fiscal Angola", "cidadania fiscal".
- Ajustar títulos/descrições de `/`, `/areas`, `/conteudo`, `/faq` para incluirem termos genéricos de intenção de pesquisa (educação fiscal, literacia tributária, impostos em Angola) mantendo os limites de comprimento (title <60, description <160).
- Adicionar `ItemList` + `BreadcrumbList` (JSON-LD) na página de links; manter Organization/WebSite existentes.
- Enriquecer `knowsAbout`/`keywords` do schema Organization com fiscalidade, legislação tributária, IRT, IVA, NIF, AGT.
- H2/H3 semânticos por categoria, com palavras-chave naturais no texto (sem keyword stuffing).
- Actualizar `scripts/generate-sitemap.ts` (nova entrada) e regenerar `public/sitemap.xml`; acrescentar a página ao `public/llms.txt`.
- Submeter a nova URL ao IndexNow (Bing/Edge) via função existente.

## Notas técnicas
- Componentes: `src/pages/UsefulLinks.tsx` + `src/components/UsefulLinksGrid.tsx` (reutilizável na home).
- Usa `Layout`, `Section`, `SectionHeader as="h1"`, `framer-motion` e tokens de cor existentes (sem cores fixas).
- Sem alterações de base de dados: os links são estáticos num ficheiro `src/data/useful-links.ts`.
- Nenhum `lastmod` inventado no sitemap.
