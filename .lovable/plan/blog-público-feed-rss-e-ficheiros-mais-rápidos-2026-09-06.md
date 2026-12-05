# Blog público, feed RSS e ficheiros mais rápidos

## 1. Artigos publicados não aparecem ao público (causa confirmada)

Testei o blog como visitante anónimo (sem sessão) e o pedido falha com
`permission denied for function can_edit_blog`. A regra de leitura dos artigos usa essa
função interna, e uma alteração de segurança anterior retirou aos visitantes o direito de
a executar. Resultado: quem está autenticado (administração) vê os artigos, e o público
não vê nada — nem lista, nem artigo, nem categorias/autores.

Correcção:
- Dar direito de execução às funções internas `can_edit_blog` e `has_role` também ao
  visitante anónimo (continuam a devolver "falso" para quem não tem sessão, portanto não
  há perda de segurança), ou reescrever as regras para não chamarem a função quando não
  existe sessão. Escolha: manter a função e conceder o direito, com uma guarda
  `auth.uid() IS NULL → falso`.
- Rever as regras de leitura de `blog_posts` para não expor artigos arquivados na lista
  pública (hoje `arquivado` está incluído na leitura pública).
- Depois da migração, confirmar por pedido anónimo que a lista, o artigo, categorias,
  autores, etiquetas e comentários aprovados respondem correctamente.

## 2. Feed RSS a funcionar

O botão "Feed RSS" aponta para `/blog/rss.xml`, endereço que não existe (devolve a página
do site). Plano:
- Criar uma função de servidor `blog-rss` que gera XML válido (RSS 2.0) com os artigos
  publicados: título, ligação, resumo, data, autor, categoria e imagem.
- Encaminhar `/blog/rss.xml` para essa função e actualizar o botão do blog.
- Acrescentar a etiqueta de descoberta automática do feed no cabeçalho do site
  (`link rel="alternate" type="application/rss+xml"`), para leitores de notícias e motores
  de busca encontrarem o feed sozinhos.
- Cache curta (10 min) para respostas rápidas.

## 3. Regras claras de ficheiros no blog

Definir e mostrar, junto de cada campo de envio, as dimensões e limites recomendados, com
validação antes do envio (mensagem clara em português quando o ficheiro não cumpre):

| Uso | Dimensão ideal | Formatos | Tamanho máximo |
| --- | --- | --- | --- |
| Imagem de capa do artigo | 1600 x 900 (16:9) | JPG, PNG, WebP | 5 MB (comprimida automaticamente) |
| Imagem social (partilha) | 1200 x 630 | JPG, PNG, WebP | 5 MB |
| Imagem dentro do artigo | largura 1200 | JPG, PNG, WebP | 5 MB |
| Galeria | 1200 x 800 | JPG, PNG, WebP | 5 MB por imagem |
| Fotografia de autor | 400 x 400 (quadrada) | JPG, PNG, WebP | 2 MB |
| Vídeo | até 1920 de largura | MP4 (H.264) | 50 MB |
| Áudio | — | MP3, M4A | 20 MB |
| Documentos | — | PDF, DOCX, XLSX, PPTX | 20 MB |

## 4. Carregamento de ficheiros mais rápido

- Comprimir e redimensionar as imagens no próprio navegador antes de enviar (WebP quando
  suportado), aproveitando o utilitário de compressão já existente no projecto: ficheiros
  de vários MB passam normalmente para algumas centenas de KB.
- Enviar vários ficheiros em paralelo (em vez de um a um) com barra de progresso.
- Manter a validação de tipo/tamanho antes do envio, para não gastar dados em ficheiros
  que iriam ser rejeitados.
- Nas páginas públicas: imagens com `loading="lazy"`, `decoding="async"`, dimensões
  declaradas (evita salto do texto) e cache longa, para leitura mais rápida no telemóvel.

## Detalhes técnicos

- Migração: `GRANT EXECUTE` de `public.can_edit_blog` e `public.has_role` a `anon`, com
  `auth.uid() IS NULL` a devolver falso; ajuste da política `Anyone can view published posts`
  para `status IN ('publicado','actualizado')` na leitura anónima.
- Nova função `supabase/functions/blog-rss/index.ts` (pública, `verify_jwt = false`),
  a ler `blog_posts` com a chave publicável e a devolver `application/rss+xml`.
- Regras de ficheiros centralizadas num módulo novo (`src/lib/blogUploadRules.ts`) usado
  por `BlockEditor.tsx`, `AdminBlogMedia.tsx` e `AdminBlogPost.tsx`; envio paralelo em
  `uploadBlogFile` com compressão via `src/lib/compressImage.ts`.
- Verificação final: pedido anónimo à lista e ao artigo, feed validado, e envio de imagem
  grande a confirmar redução de tamanho.
