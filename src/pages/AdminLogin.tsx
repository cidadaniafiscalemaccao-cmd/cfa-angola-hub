import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { logSecurityEvent } from "@/lib/security-log";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    logSecurityEvent("admin_route_access", { route: "/gestao" });
    return () => { document.head.removeChild(meta); };
  }, []);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate("/gestao/galeria", { replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  const isLocked = lockedUntil && Date.now() < lockedUntil;

  const handleForgotPassword = async () => {
    if (!email) {
      toast({
        title: "Introduza o seu email",
        description: "Digite o email da conta de gestão para receber o link de recuperação.",
        variant: "destructive",
      });
      return;
    }
    setResetSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/gestao/redefinir-senha`,
      });
      if (error) throw error;
      logSecurityEvent("password_reset_requested", { route: "/gestao", metadata: { email_hash: email.length } });
      toast({
        title: "Link enviado",
        description: "Se este email corresponder a uma conta de gestão, receberá um link de recuperação em instantes.",
      });
    } catch (err: any) {
      toast({
        title: "Não foi possível enviar o link",
        description: err.message || "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const newFailed = failedAttempts + 1;
        setFailedAttempts(newFailed);
        logSecurityEvent("login_failed", {
          severity: newFailed >= 3 ? "warning" : "info",
          route: "/gestao",
          metadata: { attempt: newFailed, email_hash: email.length },
        });
        if (newFailed >= 5) {
          setLockedUntil(Date.now() + 60_000);
          logSecurityEvent("brute_force_lockout", { severity: "critical", route: "/gestao", metadata: { attempts: newFailed } });
          setTimeout(() => { setLockedUntil(null); setFailedAttempts(0); }, 60_000);
        }
        throw error;
      }
      setFailedAttempts(0);
      logSecurityEvent("login_success", { route: "/gestao" });
    } catch (err: any) {
      toast({
        title: "Erro de autenticação",
        description: isLocked ? "Demasiadas tentativas. Aguarde 60 segundos." : (err.message || "Credenciais inválidas."),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-lg border border-border">
        <h1 className="font-heading text-2xl font-bold text-foreground mb-6 text-center">
          Área de Gestão
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cfa.ao"
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="password">Palavra-passe</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={submitting || !!isLocked}>
            {isLocked ? "Bloqueado (60s)" : submitting ? "A entrar..." : "Entrar"}
          </Button>
        </form>
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={resetSubmitting}
          className="mt-4 w-full text-center text-sm text-primary hover:underline disabled:opacity-50"
        >
          {resetSubmitting ? "A enviar link…" : "Esqueci a palavra-passe"}
        </button>
      </div>
    </div>
  );
};

export default AdminLogin;
