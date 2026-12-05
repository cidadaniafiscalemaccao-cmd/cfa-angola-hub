# Planeamento Completo — Módulo BLOG da CFA

Documento de arquitectura. Nada é implementado neste passo.

## 1. Visão geral da solução

O CFA Blog é uma secção nativa do site institucional (mesma aplicação, mesmo backend, mesmo Admin em `/gestao`), publicada em `cfaangola.org/blog` e com artigos em `cfaangola.org/blog/<slug>`. Não há Admin separado: a gestão editorial entra como novo grupo de menus no Admin existente.

Funciona como centro editorial, biblioteca de conhecimento, arquivo histórico e sistema de valorização de autores. Leitura totalmente aberta; autenticação apenas para gostos, comentários e artigos guardados. Sem publicidade nem monetização na V1. TaxQuest e CFA Gest continuam plataformas independentes — a ligação é apenas por CTA contextual para `taxquest.cfaangola.org`.

## 2. Arquitectura funcional

Quatro domínios funcionais:

1. **Publicação** — artigos, categorias, tags, media, agendamento, versões.
2. **Autoria** — perfis editoriais criados pelo Editor (autores não têm conta), distintivos e honras históricas.
3. **Interacção** — gostos, comentários moderados, partilhas, visualizações, guardados.
4. **Descoberta** — página do blog, pesquisa, filtros, relacionados, SEO, sitemap, RSS.

```text
Leitor  ──►  /blog, /blog/<slug>          (público, sem conta)
Leitor autenticado ──► like, comentário, guardar
Editor  ──►  /gestao/blog/*               (editorial)
Admin   ──►  /gestao/*  (tudo)            (site + blog)
```

## 3. Arquitectura técnica

- Frontend: React + Vite + Tailwind, dentro do projecto actual. Rotas novas em `src/App.tsx` com lazy loading e integração no `routePrefetch` já existente.
- Backend: Lovable Cloud (Postgres + Auth + Storage + Edge Functions), reutilizando o cliente e o RBAC actuais (`user_roles` + `has_role`).
- Edge Functions para o que não pode viver no cliente: contagem de visualizações com anti-spam, publicação de artigos agendados (cron), submissão IndexNow/sitemap, geração de RSS.
- Storage: novo bucket público `blog-media` para imagens/PDFs/ficheiros editoriais; caminhos organizados por ano/mês.
- Renderização: conteúdo guardado em formato estruturado (JSON de blocos) e renderizado por componentes tipados — sem HTML livre injectado, para segurança e consistência visual.
- SEO por rota via o padrão `PageSEO`/`SEOSchemas` já usado no site.

## 4. Estrutura completa do Blog público

- `/blog` — hero com artigo em destaque, faixa de categorias, grelha de artigos recentes (paginação ou "carregar mais"), coluna/secção "Mais lidos", pesquisa, autores em destaque, CTA TaxQuest, subscrição RSS.
- `/blog/categoria/<slug>` — listagem por categoria com descrição da categoria.
- `/blog/tag/<slug>` — listagem por tag.
- `/blog/autores` — directório de autores.
- `/blog/autores/<slug>` — perfil público: foto, biografia, área temática, data de entrada, links profissionais, distintivos, publicações, métricas de impacto.
- `/blog/pesquisa?q=` — resultados (título, resumo, tags, autor).
- `/blog/honras` — Honras Históricas.
- `/blog/guardados` — apenas para leitor autenticado.
- Mobile-first: uma coluna, tipografia editorial grande, imagens `lazy`, barra de progresso fixa, acções (like/partilhar/copiar link) numa barra inferior fixa no telemóvel.

## 5. Estrutura completa do Admin (`/gestao/blog`)

Novo grupo no `AdminLayout` (mantendo `noindex`):

- **Painel** `/gestao/blog` — dashboard editorial com KPIs e filtros temporais.
- **Artigos** `/gestao/blog/artigos` — tabela com estado, autor, categoria, data, vistas; filtros e pesquisa; acções em massa.
- **Editor** `/gestao/blog/artigos/novo` e `/editar/:id` — editor de blocos, painel lateral com autor, categoria, tags, capa, SEO, agendamento, pré-visualização.
- **Autores** `/gestao/blog/autores` — criar/editar perfis editoriais, atribuir distintivos.
- **Categorias e tags** `/gestao/blog/taxonomias`.
- **Comentários** `/gestao/blog/comentarios` — fila de moderação por estado.
- **Media Library** `/gestao/blog/media`.
- **Honras Históricas** `/gestao/blog/honras`.
- Toda a acção editorial fica registada em `admin_logs` (padrão já existente).

## 6. Perfis e permissões

| Capacidade | Admin | Editor | Leitor autenticado | Anónimo |
|---|---|---|---|---|
| Ler artigos publicados | ✓ | ✓ | ✓ | ✓ |
| Criar/editar/publicar artigos | ✓ | ✓ | – | – |
| Moderar comentários | ✓ | ✓ | – | – |
| Gerir autores, taxonomias, media | ✓ | ✓ | – | – |
| Atribuir distintivos históricos e honras | ✓ | – | – | – |
| Apagar artigos definitivamente | ✓ | – | – | – |
| Restante Admin do site (segurança, transparência, contadores…) | ✓ | – | – | – |

RBAC: acrescentar o valor `editor` ao enum de papéis e usar `has_role(auth.uid(),'editor')` nas políticas do blog; o Admin mantém acesso total. Autores não recebem conta.

## 7. Fluxo editorial

`rascunho → em_revisao → aprovado → agendado → publicado → actualizado → arquivado`

- Autores/convidados entregam texto fora do sistema; o Editor cria o artigo e atribui a autoria.
- `agendado` requer data futura; uma função agendada publica automaticamente na hora marcada.
- `publicado → actualizado` regista `updated_at` visível ao leitor, sem alterar a data de publicação original.
- `arquivado` sai das listagens mas mantém a URL acessível (ou redirecciona, à escolha do Editor).
- A autoria original é imutável: só o Admin pode corrigi-la; edições registam quem editou em separado.

## 8. Modelo de artigos

Campos conceptuais: título, subtítulo/resumo, slug único, corpo em blocos, imagem de capa (+alt), categoria principal (1), tags (N), autor (1 perfil editorial), estado, data de publicação, data de agendamento, data de actualização, tempo estimado de leitura (calculado), destaque na home do blog, idioma (`pt` na V1), contadores desnormalizados de vistas/likes/comentários, campos SEO (ver §19), editor responsável pela última alteração.

Histórico: cada gravação guarda uma revisão (snapshot do corpo + metadados + quem editou), permitindo ver e restaurar versões.

## 9. Modelo de autores

Perfil editorial independente de conta: nome, slug, fotografia, biografia, área temática, data de entrada como autor, links profissionais (lista opcional), visível/oculto, notas internas. Métricas derivadas: artigos publicados, vistas totais, likes, comentários. Ligação opcional a um `user_id` apenas se um dia o autor tiver conta — nunca obrigatório.

## 10. Modelo de categorias e tags

- Categorias: nome, slug, descrição, cor/ícone, ordem, texto SEO próprio. Seed: Educação Fiscal, Cidadania Fiscal, Fiscalidade, Contabilidade, Educação Financeira, Empreendedorismo, Legislação e Actualizações, CFA. Um artigo = uma categoria.
- Tags: nome, slug; relação N:N com artigos. Seed sugerido: IVA, NIF, AGT, impostos, facturação, Angola, empresas, juventude, contabilidade.

## 11. Modelo de comentários

Comentário ligado a artigo e a utilizador autenticado, com corpo, estado (`pendente`, `aprovado`, `rejeitado`, `spam`), resposta opcional a outro comentário (1 nível), data, e registo de quem moderou. Só comentários aprovados são públicos. Editor/Admin moderam. Sem comentários anónimos na V1.

## 12. Modelo de likes

Um registo por (artigo, utilizador) com unicidade garantida; retirar o gosto elimina o registo. Contagem pública agregada. Likes anónimos não existem como métrica oficial.

## 13. Modelo de visualizações

Registo de evento por artigo com hash de sessão/IP+agente, data e origem. Anti-spam: uma visualização por artigo por sessão dentro de uma janela (ex.: 6 h), validada do lado servidor por Edge Function; o cliente nunca escreve directamente. Métricas: vistas totais e leitores únicos estimados (contagem distinta de hashes).

## 14. Sistema de distintivos

Catálogo de distintivos com nome, descrição, ícone, tipo (`historico` ou `reconhecimento`) e regra de atribuição (manual ou critério simples automático). Atribuição guarda autor, distintivo, data e motivo — histórico preservado, nunca sobrescrito.

- Históricos (manuais, só Admin): Autor Fundador, Primeira Publicação, Pioneiro Editorial.
- Reconhecimento: Autor CFA, Autor Destaque, Especialista CFA, Contribuidor de Destaque, Autor Consistente — sugeridos pelo sistema com base em qualidade/consistência/impacto, mas confirmados por uma pessoa. Sem gamificação, sem pontos, sem rankings públicos competitivos.

## 15. Sistema de Honras Históricas

Registo curado de pessoas e contribuições marcantes: título da honra, pessoa/autor associado, ano ou período, narrativa, imagem, ordem de apresentação. Apresentado em `/blog/honras` e referenciado no perfil do autor. Atribuição exclusiva do Admin, com data e motivo, e imutável na prática (alterações registadas).

## 16. Media Library

Repositório central de imagens, PDFs, documentos e ficheiros: nome, ficheiro, tipo, tamanho, dimensões, alt text, descrição, data, quem carregou, tags simples. Interface com pesquisa, filtros por tipo/data, pré-visualização, cópia de link e reutilização directa dentro do editor. Sem duplicação de uploads.

## 17. Analytics

Dashboard editorial: publicados, rascunhos, em revisão, agendados, vistas, likes, comentários, partilhas; tops de mais lidos, mais gostados, mais comentados, mais partilhados; impacto por autor. Filtros: hoje, 7 dias, 30 dias, este ano, total. Agregações no servidor (vistas materializadas ou funções agregadoras) para manter rapidez.

## 18. SEO (por artigo)

SEO Title, Meta Description, slug, palavra-chave principal, imagem Open Graph, alt text, canonical URL. Global: `/blog` e categorias com metadados próprios, sitemap do blog integrado no gerador já existente, feed RSS, Schema.org `Article`/`BlogPosting` com autor e datas, Open Graph e Twitter Cards, breadcrumbs estruturados, IndexNow ao publicar/actualizar.

## 19. URLs e redirects

- `/blog`, `/blog/<slug>`, `/blog/categoria/<slug>`, `/blog/tag/<slug>`, `/blog/autores/<slug>`.
- Slugs permanentes; alterar um slug cria automaticamente um redireccionamento 301 do antigo.
- Tabela de redirects gerida no Admin (origem → destino, tipo 301), servida na aplicação e documentada para configuração a nível de domínio.
- URLs relativas ao domínio, independentes do host — funcionam em preview e em `cfaangola.org`.

## 20. Migração do Blog antigo

Faseada, sem desligar nada de imediato: (1) construir o novo blog; (2) inventariar todos os artigos antigos com URL, título, data, autor, imagens; (3) migrar conteúdo manualmente/semi-assistido pelo Editor; (4) verificar títulos, textos, imagens, autores, datas e links; (5) preservar slugs sempre que possível e criar 301 quando não; (6) validar SEO e indexação; (7) período de coexistência com monitorização; (8) só então descontinuar o blog antigo.

## 21. Integração com TaxQuest

CTA contextual (por artigo, por categoria e na home do blog) para `taxquest.cfaangola.org`, com link externo seguro (`_blank`, `noopener noreferrer`, indicador visual). Nenhuma partilha de tabelas administrativas.

## 22. Estrutura conceptual da base de dados

Entidades (sem SQL nesta fase): `blog_posts`, `blog_post_revisions`, `blog_authors`, `blog_categories`, `blog_tags`, `blog_post_tags`, `blog_comments`, `blog_likes`, `blog_views`, `blog_saved_posts`, `blog_badges`, `blog_author_badges`, `blog_honours`, `blog_media`, `blog_redirects`. Reutiliza-se `user_roles` (com novo papel `editor`) e `admin_logs`.

## 23. Relações entre entidades

```text
blog_authors 1─N blog_posts N─1 blog_categories
blog_posts N─N blog_tags            (blog_post_tags)
blog_posts 1─N blog_comments N─1 auth user
blog_posts 1─N blog_likes    (único por post+utilizador)
blog_posts 1─N blog_views
blog_posts 1─N blog_post_revisions
blog_authors N─N blog_badges (blog_author_badges: data + motivo)
blog_authors 1─N blog_honours
blog_media  ──► referenciada por posts (capa, blocos)
blog_redirects: slug antigo ──► destino
```

## 24. Segurança

Leitura pública apenas de artigos publicados e comentários aprovados; escrita editorial restrita a Admin/Editor por RBAC; likes/comentários/guardados restritos ao próprio utilizador; visualizações escritas apenas pelo servidor; permissões explícitas em todas as tabelas novas; conteúdo em blocos (sem HTML arbitrário) para evitar XSS; sanitização de embeds por lista branca de domínios; rate limiting em comentários e visualizações; auditoria de todas as acções editoriais.

## 25. Acessibilidade

Contraste conforme WCAG AA, hierarquia H1→H3 correcta (um H1 por artigo), alt text obrigatório nas imagens, navegação por teclado, foco visível, `aria` correcto no índice e nos acordeões, respeito por `prefers-reduced-motion`, tipografia mínima 16 px no corpo, legendas em vídeos quando aplicável.

## 26. Performance

Rotas com lazy loading e prefetch no hover (padrão actual), listagens paginadas com campos mínimos, imagens optimizadas com dimensões e `lazy`/`decoding=async`, contadores desnormalizados em vez de agregações ao vivo, cache de consultas com React Query, sitemap/RSS gerados no servidor.

## 27. Mobile UX

Uma coluna, cartões amplos, título e resumo legíveis, categorias em faixa deslizante, pesquisa acessível a um toque, barra de progresso de leitura, índice colapsável, barra inferior de acções, botões com área de toque ≥44 px, imagens sempre dentro da largura.

## 28. Plano de implementação por fases

- **Fase 1 — Fundações**: esquema de dados, papel `editor`, permissões, bucket de media.
- **Fase 2 — Admin editorial**: artigos, editor de blocos, autores, taxonomias, media library.
- **Fase 3 — Blog público**: `/blog`, artigo, categorias, tags, autores, pesquisa.
- **Fase 4 — Interacção**: likes, comentários moderados, visualizações, partilha, guardados.
- **Fase 5 — SEO e descoberta**: metadados, sitemap, RSS, Schema.org, redirects, IndexNow.
- **Fase 6 — Analytics e reconhecimento**: dashboard, distintivos, Honras Históricas.
- **Fase 7 — Migração**: importação, validação, 301, coexistência, descontinuação.

## 29. Dependências e riscos

- Autenticação de leitores: exige registo/login público (novo em relação ao Admin actual) — definir provedores antes da Fase 4.
- Publicação agendada depende de tarefa periódica no servidor.
- Migração manual do blog antigo consome tempo do Editor; risco de perda de SEO se os 301 falharem.
- Editor de blocos é a peça de maior esforço de UX; risco de complexidade excessiva se se acrescentarem blocos a mais.
- Moderação de comentários exige presença humana contínua — se não houver, ponderar comentários desligados por omissão.
- Domínio final e subdomínio TaxQuest têm de estar configurados antes da validação SEO.

## 30. Checklist final antes da implementação

Categorias e tags iniciais confirmadas · lista de autores fundadores e primeiras honras definida · quem serão os Editores · provedores de login para leitores · comentários activos ou não à partida · inventário completo do blog antigo com URLs · imagem OG por omissão · política de privacidade actualizada (comentários, likes, analytics) · identidade visual editorial aprovada.

## V1 / preparado / V2

**Implementar na V1**: artigos com blocos e revisões, categorias e tags, autores editoriais com perfil público, fluxo editorial completo com agendamento, blog público (home, artigo, categoria, tag, autor, pesquisa), likes, comentários moderados, visualizações protegidas, partilha e copiar link, índice automático e progresso de leitura, media library, dashboard editorial com filtros, SEO por artigo, sitemap, RSS, Schema.org, redirects 301, CTA TaxQuest, distintivos e Honras Históricas com atribuição manual.

**Preparado mas não implementado**: campo de idioma e estrutura pronta para versões em Inglês; critérios automáticos de distintivos (apenas sugestões, sem automatismo activo); artigos guardados pelo leitor caso o login público seja adiado; newsletter.

**Deixar para V2**: multilíngue efectivo (PT/EN com hreflang), newsletter e envio de novidades, séries/dossiês temáticos, comentários com respostas em vários níveis e reacções, recomendações personalizadas, área de leitor com histórico, exportação de relatórios editoriais, publicidade ou monetização (fora de âmbito).
