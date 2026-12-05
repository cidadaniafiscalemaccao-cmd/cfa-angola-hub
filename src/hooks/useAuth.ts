import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logAdminAction } from "@/lib/adminLog";
import type { User, Session } from "@supabase/supabase-js";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditor, setIsEditor] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          const { data } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id);
          const roles = (data ?? []).map((r) => r.role as string);
          setIsAdmin(roles.includes("admin"));
          setIsEditor(roles.includes("admin") || roles.includes("editor"));

          if (event === "SIGNED_IN") {
            logAdminAction("login", "auth", { email: session.user.email });
          }
        } else {
          if (event === "SIGNED_OUT") {
            logAdminAction("logout", "auth");
          }
          setIsAdmin(false);
          setIsEditor(false);
        }
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id)
          .then(({ data }) => {
            const roles = (data ?? []).map((r) => r.role as string);
            setIsAdmin(roles.includes("admin"));
            setIsEditor(roles.includes("admin") || roles.includes("editor"));
            setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await logAdminAction("logout", "auth");
    await supabase.auth.signOut();
  };

  return { user, session, isAdmin, isEditor, loading, signOut };
}
