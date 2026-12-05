import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { logSecurityEvent } from "@/lib/security-log";
import { PageSEO } from "@/components/SEOSchemas";

const AdminResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Supabase recovery links produce a session on load; also allow already-logged-in
    // admins who must change a temporary password.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
      else setError("Sessão de recuperação inválida ou expirada. Solicite um novo link.");
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      setError("A palavra-passe deve ter pelo menos 10 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As palavras-passe não coincidem.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({
        password,
        data: { must_change_password: false, password_updated_at: new Date().toISOString() },
      });
      if (updErr) throw updErr;
      logSecurityEvent("password_reset", { route: "/gestao/redefinir-senha" });
      toast({ title: "Palavra-passe actualizada", description: "Já pode aceder à Área de Gestão." });
      navigate("/gestao/galeria", { replace: true });
    } catch (err: any) {
      setError(err.message || "Não foi possível actualizar a palavra-passe.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <PageSEO
        title="Redefinir palavra-passe | Área de Gestão CFA"
        description="Redefinição segura da palavra-passe da Área de Gestão."
        path="/gestao/redefinir-senha"
        noindex
      />
      <div className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-lg border border-border">
        <h1 className="font-heading text-2xl font-bold text-foreground mb-2 text-center">
          Redefinir palavra-passe
        </h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Defina uma nova palavra-passe forte para a sua conta de gestão.
        </p>
        {!ready && !error && (
          <p className="text-sm text-muted-foreground text-center">A validar sessão…</p>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        {ready && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">Nova palavra-passe</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <p className="mt-1 text-xs text-muted-foreground">Mínimo 10 caracteres.</p>
            </div>
            <div>
              <Label htmlFor="confirm">Confirmar palavra-passe</Label>
              <Input
                id="confirm"
                type="password"
                required
                minLength={10}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "A actualizar…" : "Actualizar palavra-passe"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminResetPassword;