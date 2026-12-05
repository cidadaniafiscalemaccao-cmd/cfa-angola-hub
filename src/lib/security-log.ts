import { supabase } from "@/integrations/supabase/client";

export type SecurityEventType =
  | "login_failed"
  | "login_success"
  | "admin_route_access"
  | "admin_route_blocked"
  | "brute_force_lockout"
  | "form_submission"
  | "form_blocked"
  | "recaptcha_failed"
  | "rate_limit_exceeded"
  | "password_reset"
  | "password_reset_requested";

export async function logSecurityEvent(
  event_type: SecurityEventType,
  opts: { severity?: "info" | "warning" | "critical"; route?: string; metadata?: Record<string, unknown> } = {},
) {
  try {
    await supabase.functions.invoke("log-security-event", {
      body: {
        event_type,
        severity: opts.severity ?? "info",
        route: opts.route ?? (typeof window !== "undefined" ? window.location.pathname : undefined),
        metadata: opts.metadata ?? {},
      },
    });
  } catch (e) {
    // never break UX on logging failure
    console.warn("security log failed", e);
  }
}