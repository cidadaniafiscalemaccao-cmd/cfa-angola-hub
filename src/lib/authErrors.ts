// Traduz erros comuns de autenticação para mensagens amigáveis em português.
const RULES: Array<[RegExp, string]> = [
  [/for security purposes.*after (\d+) second/i, "Por segurança, só é possível repetir o pedido dentro de $1 segundos. Aguarde um pouco e tente de novo."],
  [/email not confirmed/i, "Confirme primeiro o seu email através do link que enviámos."],
  [/invalid login credentials/i, "Email ou palavra-passe incorrectos."],
  [/user already registered/i, "Já existe uma conta com este email. Tente entrar ou recuperar a palavra-passe."],
  [/signups not allowed/i, "O registo de novas contas está temporariamente desactivado."],
  [/password should be at least/i, "A palavra-passe deve ter pelo menos 8 caracteres."],
  [/rate limit exceeded/i, "Demasiadas tentativas. Aguarde alguns minutos e tente de novo."],
  [/unable to validate email/i, "Verifique o endereço de email introduzido."],
  [/session missing/i, "A sua sessão expirou. Volte a entrar na sua conta."],
  [/fake email addresses are not allowed/i, "Este endereço de email não é válido."],
  [/email to this address could not be delivered/i, "Não foi possível enviar para este email. Verifique o endereço e tente de novo."],
];

export const friendlyAuthError = (message: string): string => {
  for (const [re, text] of RULES) {
    const m = message.match(re);
    if (m) return text.replace("$1", m[1] ?? "");
  }
  return message;
};
