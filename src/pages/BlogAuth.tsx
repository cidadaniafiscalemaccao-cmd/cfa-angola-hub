import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { friendlyAuthError } from "@/lib/authErrors";
import { toast } from "@/hooks/use-toast";

const BlogAuth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirectTo = params.get("redirect") ?? "/blog";
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(redirectTo, { replace: true });
  }, [user, loading, navigate, redirectTo]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        toast({ title: "Não foi possível entrar", description: friendlyAuthError(error.message), variant: "destructive" });
        return;
      }
      navigate(redirectTo, { replace: true });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/blog`,
        },
      });
      setBusy(false);
      if (error) {
        toast({ title: "Não foi possível criar a conta", description: friendlyAuthError(error.message), variant: "destructive" });
        return;
      }
      toast({
        title: "Conta criada",
        description: "Enviámos um email de confirmação. Abra o link para começar a comentar e guardar artigos.",
      });
      setMode("entrar");
    }
  };

  const field = "w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none";

  return (
    <Layout>
      <PageSEO
        title="Entrar no CFA Blog"
        description="Entre ou crie conta de leitor para gostar, guardar e comentar artigos do CFA Blog."
        path="/blog/entrar"
        noindex
      />
      <Section>
        <nav aria-label="Trilho de navegação" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <ChevronRight size={12} />
          <span>Conta de leitor</span>
        </nav>

        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            {mode === "entrar" ? "Entrar" : "Criar conta de leitor"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A leitura do blog é livre. A conta serve apenas para gostar, guardar e comentar artigos.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "criar" ? (
              <div>
                <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-foreground">
                  Nome
                </label>
                <input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required className={field} />
              </div>
            ) : null}
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={field}
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-foreground">
                Palavra-passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={field}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {busy ? "A processar…" : mode === "entrar" ? "Entrar" : "Criar conta"}
            </button>
          </form>

          {mode === "entrar" ? (
            <button
              type="button"
              onClick={async () => {
                if (!email) {
                  toast({ title: "Escreva primeiro o seu email", variant: "destructive" });
                  return;
                }
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: `${window.location.origin}/blog/redefinir-senha`,
                });
                toast(
                  error
                    ? { title: "Não foi possível enviar", description: friendlyAuthError(error.message), variant: "destructive" }
                    : { title: "Email enviado", description: "Abra o link no seu email para definir uma nova palavra-passe." },
                );
              }}
              className="mt-4 w-full text-sm text-primary hover:underline"
            >
              Esqueci-me da palavra-passe
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setMode(mode === "entrar" ? "criar" : "entrar")}
            className="mt-3 w-full text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
          >
            {mode === "entrar" ? "Ainda não tem conta? Criar conta de leitor" : "Já tem conta? Entrar"}
          </button>
        </div>
      </Section>
    </Layout>
  );
};

export default BlogAuth;
