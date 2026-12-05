import { supabase } from "@/integrations/supabase/client";

export async function logAdminAction(
  actionType: string,
  entityAffected?: string,
  details?: Record<string, unknown>
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("admin_logs").insert({
      admin_id: user.id,
      action_type: actionType,
      entity_affected: entityAffected ?? null,
      details: details ?? null,
      ip_address: null, // Not available client-side
    } as any);
  } catch (err) {
    console.error("Failed to log admin action:", err);
  }
}
