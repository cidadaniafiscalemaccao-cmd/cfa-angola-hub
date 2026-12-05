# Reactivar promoção e ecrã de lançamento da Tax Quest (versão "uau")

## Objectivo
Voltar a mostrar o card flutuante na página inicial e um ecrã de lançamento espectacular da Tax Quest, com data prevista **16 de Setembro de 2026**, mantendo o redireccionamento para a plataforma depois dessa data.

## 1. Card flutuante "Brevemente" (Home)
- Reaproveitar o `WorkshopPromoCard` como card promocional da **Tax Quest**, apontando para `/tax-quest`.
- Contagem dinâmica para 16 de Setembro de 2026 (dias / horas), fecho por sessão, entrada suave após ~0,8s.
- Upgrade visual premium + espectacular:
  - superfície de vidro (blur, borda luminosa, sombra profunda) com gradiente institucional azul/verde/dourado;
  - fogo de artifício discreto: partículas/faíscas animadas em CSS que disparam ao aparecer e ao passar o rato, sem poluir a leitura;
  - selo "Brevemente" com brilho pulsante e dígitos da contagem com micro-animação a cada mudança;
  - CTA "Ver contagem" com seta que desliza.
- Respeitar `prefers-reduced-motion` (usar o hook já existente) e não tapar conteúdo em mobile.

## 2. Ecrã de lançamento da Tax Quest (`/tax-quest`)
- Antes de 16 de Setembro de 2026: ecrã de contagem (não redirecciona).
- A partir dessa data: mantém-se o comportamento actual de redireccionar para a plataforma, mas com um ecrã de lançamento antes — sequência curta e celebratória (fogo de artifício + "A abrir a Tax Quest…") e depois o redireccionamento, com link manual de reserva caso o utilizador prefira clicar.
- Redesenho do ecrã de contagem:
  - fundo com camadas de gradiente, brilho radial e partículas lentas;
  - contador em cartões de vidro com dígitos que rolam ao mudar;
  - badges de features (Jogos & Missões, Aprendizagem, Interactivo) com hover elevado;
  - imagem com moldura luminosa e leve efeito de profundidade ao mover o rato;
  - manter a nota "data prevista, sujeita a confirmação" e o `noindex`.

## 3. Datas centralizadas
- Actualizar a data de desbloqueio da Tax Quest para 16 de Setembro de 2026 (00h00, Luanda) e usar essa mesma constante no card e no ecrã, para nunca ficarem dessincronizados.

## Notas técnicas
- Ficheiros envolvidos: `src/lib/taxQuestGate.ts`, `src/components/WorkshopPromoCard.tsx` (renomeado para card da Tax Quest), `src/pages/TaxQuestGate.tsx`, `src/pages/Index.tsx`, e novos keyframes/utilitários (partículas, brilho, roll de dígitos) em `src/index.css` + `tailwind.config.ts`.
- Todas as cores via tokens semânticos existentes — sem cores fixas.
- Corrigir também um erro de execução actual no preview (`Cannot read properties of null (reading 'useEffect')`), causado por duplicação de instâncias do React na resolução do Vite.
- Sem alterações de backend, SEO estrutural ou rotas: `/tax-quest` continua `noindex` e fora do sitemap.
