# Auditoria completa de lançamento e correcções

## Problemas já identificados (corrigir de imediato)
- **Painel de gestão:** o link "Media" do menu do Blog aponta para uma página que não existe (`/gestao/blog/media`). A página real é `/gestao/blog/midia`, por isso o link abre "página não encontrada".
- **SEO:** o mapa do site (sitemap) tem 20 páginas, mas nenhuma do Blog (`/blog`, artigos, categorias, autores). Por isso o Google não descobre os artigos.

## 1. Formulários
- Testar o envio de cada formulário com dados reais: Contacto, entrar e criar conta no Blog, comentários, recuperação de senha e entrada na gestão.
- Confirmar que cada um mostra mensagens de erro claras em português, impede envios duplicados e mostra confirmação de sucesso.
- Confirmar a protecção anti-spam (reCAPTCHA, campo escondido e limite de tentativas) no Contacto e no envio de comentários. Acrescentá-la onde faltar.

## 2. Telemóvel (320px, 390px e tablet)
- Percorrer todas as páginas públicas, do Blog e da gestão. Procurar texto cortado, botões demasiado pequenos para o dedo (menos de 44px), deslize horizontal, menus que não fecham e janelas que saem do ecrã.
- Corrigir o que for encontrado, mantendo o design actual.

## 3. SEO
- Gerar o sitemap automaticamente com as páginas do Blog: artigos publicados, categorias, tags e autores visíveis.
- Ler a revisão de SEO e corrigir os problemas pendentes.
- Confirmar que cada artigo tem título, descrição, link canónico (endereço oficial da página) e dados estruturados de artigo.
- Confirmar que `/gestao`, `/blog/guardados` e `/blog/entrar` ficam fora do Google.

## 4. Painel de gestão (com sessão de administrador)
- Abrir cada secção: Galeria, Contadores, Transparência, Contactos, Logs, Segurança, Workshop e as 6 secções do Blog.
- Testar criar, editar e apagar um item de teste em cada secção e confirmar que aparece no site público. Os itens de teste são apagados no fim.
- Confirmar que um editor só vê a área do Blog.

## 5. Qualidade geral
- Rever erros na consola do navegador e pedidos falhados em todas as páginas.
- Confirmar links partidos, imagens em falta e páginas 404.
- Confirmar que os links externos abrem num separador novo, com o indicador visual.
- Correr os testes automáticos existentes.

## Entrega
Um relatório curto em português com o que foi verificado, o que foi corrigido e o que ficou pendente, com a razão de cada pendente.

## Detalhes técnicos
- Corrigir o `href` em `AdminLayout.tsx` para `/gestao/blog/midia`.
- `scripts/generate-sitemap.ts`: buscar ao backend os artigos com estado `publicado` ou `actualizado`, as categorias, as tags e os autores visíveis. Acrescentar `/blog` e `/blog/autores`. O `lastmod` vem do `content_updated_at` ou do `published_at` de cada artigo.
- Acrescentar `noindex` às páginas `/blog/guardados` e `/blog/entrar` e excluí-las no `robots.txt`.
- A verificação é feita com Playwright: sessão de administrador criada através do auth-session, em 1280px e 390px.
