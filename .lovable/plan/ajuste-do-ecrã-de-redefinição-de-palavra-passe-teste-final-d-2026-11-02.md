# Ajuste do ecrã de redefinição de palavra-passe + teste final do sistema

## 1. Ecrã de redefinição (`src/pages/BlogResetPassword.tsx`)

Problema confirmado: abrir o ecrã sem sessão iniciada mostra o formulário e, ao guardar, aparece o erro técnico "Auth session missing!".

Alterações:

- Ao abrir a página, o ecrã verifica se existe sessão de recuperação válida:
  - **Com sessão válida:** mostra o formulário normal, como hoje.
  - **Sem sessão (link expirado, já usado ou aberto directamente):** substitui o formulário por um cartão amigável com a mensagem:
    "O link de recuperação expirou ou é inválido. Solicite um novo link na página de acesso."
    e um botão "Ir para o acesso do Blog" que leva a `/blog/entrar`.
- Se, mesmo com formulário visível, o guardar falhar com "Auth session missing!", o erro em inglês é substituído pela mesma mensagem em português.
- O ecrã continua fora do Google (noindex), como já está.

## 2. Teste final do sistema completo

Bateria de verificação via navegador (ecrã de computador 1280px e telemóvel 390px), com correcção de tudo o que falhar nos fluxos testados:

### Fluxos do Blog com conta real
- Criar conta de leitor pelo ecrã do Blog (conta de teste, apagada no fim), entrar e sair.
- Entrar num artigo: gostar, guardar e comentar.
- Recuperação de palavra-passe: pedir o link, abrir o ecrã de redefinição e definir nova palavra-passe; confirmar a nova mensagem amigável quando o link é inválido.
- Botão "Esqueci-me da palavra-passe" na página de acesso.

### Painel de gestão
- Entrar como administrador e abrir as secções principais: Blog (artigos, autores, mídia, reconhecimento), Contactos, Galeria, Anúncios, Auditoria/KPIs.
- Guardar um artigo de teste e apagá-lo (confirma que guardar é rápido e que a gravação funciona de ponta a ponta).

### Site público
- Página inicial, Blog, artigo, autores, honras, Links Úteis (cartão unificado do Portal do Contribuinte), Workshop, Galeria, Impacto, Transparência, Contacto.
- Formulário de contacto com os campos reais (nota: no teste automático a verificação anti-bot pode recusar pedidos sem navegador real — comportamento esperado; valida-se que a mensagem de erro em português aparece).
- Cartão de anúncio/contagem decrescente visível e sem erros.

### Qualidade
- Sem deslize horizontal a 320px e 390px nas páginas testadas.
- Sem erros na consola do navegador nas páginas principais.
- Verificação de tipos (typecheck) e testes automáticos existentes a passar.

## 3. Entrega

- Correcções aplicadas nos ficheiros afectados, sem reconstruir arquitecturas existentes.
- Relatório final com o que passou e o que ficou por verificar.
