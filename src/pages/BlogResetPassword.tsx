import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import { supabase } from "@/integrations/supabase/client";
import { friendlyAuthError } from "@/lib/authErrors";
import { toast } from "@/hooks/use-toast";

const INVALID_MESSAGE =
  "O link de recuperação expirou ou é inválido. Solicite um novo link na página de acesso.";

const BlogResetPassword = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  // 'checking' → a validar o link; 'ready' → formulário; 'invalid' → link sem sessão válida
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const settled = useRef(false);

  useEffect(() => {
    let unsub = () => {};
    // O link de recuperação chega com ?code=... e o cliente troca o código por sessão.
    // Erros do lado do link (expirado/inválido) chegam como parâmetros error/error_code.
    const linkError = params.get("error") || params.get("error_code");

    const finish = (ok: boolean) => {
      if (settled.current) return;
      settled.current = true;
      unsub();
      setStatus(ok ? "ready" : "invalid");
    };

    const check = async () => {
      if (linkError) {
        finish(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        finish(true);
        return;
      }
      // Graça curta para a troca do código terminar; qualquer evento com sessão decide.
      const timer = window.setTimeout(() => {
        supabase.auth.getSession().then(({ data: retry }) => finish(Boolean(retry.session)));
      }, 2500);
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          window.clearTimeout(timer);
          finish(true);
        }
      });
      unsub = () => {
        window.clearTimeout(timer);
        sub.subscription.unsubscribe();
      };
    };
    check();
    return () => {
      settled.current = true;
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "As palavras-passe não coincidem", variant: "destructive" });
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      if (/session missing/i.test(error.message)) {
        setStatus("invalid");
      } else {
        toast({ title: "Não foi possível alterar", description: friendlyAuthError(error.message), variant: "destructive" });
      }
      return;
    }
    toast({ title: "Palavra-passe alterada" });
    navigate("/blog", { replace: true });
  };

  const field = "w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none";

  return (
    <Layout>
      <PageSEO title="Nova palavra-passe — CFA Blog" description="Defina uma nova palavra-passe para a sua conta de leitor." path="/blog/redefinir-senha" noindex />
      <Section>
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
          {status === "checking" ? (
            <p className="text-sm text-muted-foreground">A verificar o link de recuperação…</p>
          ) : status === "invalid" ? (
            <div className="text-center">
              <AlertCircle className="mx-auto text-destructive" size={32} aria-hidden />
              <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">Link de recuperação</h1>
              <p className="mt-2 text-sm text-muted-foreground">{INVALID_MESSAGE}</p>
              <Link
                to="/blog/entrar"
                className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Ir para o acesso do Blog
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-heading text-2xl font-bold text-foreground">Nova palavra-passe</h1>
              <form onSubmit={submit} className="mt-6 space-y-4">
                <input type="password" aria-label="Nova palavra-passe" placeholder="Nova palavra-passe" minLength={8} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                <input type="password" aria-label="Confirmar palavra-passe" placeholder="Confirmar palavra-passe" minLength={8} required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
                <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                  {busy ? "A guardar…" : "Guardar nova palavra-passe"}
                </button>
              </form>
            </>
          )}
        </div>
      </Section>
    </Layout>
  );
};

export default BlogResetPassword;
