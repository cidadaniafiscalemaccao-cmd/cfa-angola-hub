import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";

const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

interface Draft {
  id?: string;
  title: string;
  description: string;
  badge: string;
  link_url: string;
  cta_label: string;
  countdown_to: string;
  starts_at: string;
  ends_at: string;
  active: boolean;
  show_fireworks: boolean;
}

const EMPTY: Draft = {
  title: "",
  description: "",
  badge: "Novidade",
  link_url: "/",
  cta_label: "Saber mais",
  countdown_to: "",
  starts_at: "",
  ends_at: "",
  active: true,
  show_fireworks: true,
};

// datetime-local <-> ISO
const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIso = (v: string) => (v ? new Date(v).toISOString() : null);
const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short" }) : "—");

const AdminAnnouncements = () => {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_announcements").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-announcements"] });
    qc.invalidateQueries({ queryKey: ["site-announcement"] });
  };

  const save = async () => {
    if (!draft || !draft.title.trim()) {
      toast({ title: "Falta o título", variant: "destructive" });
      return;
    }
    setBusy(true);
    const payload = {
      title: draft.title.trim(),
      description: draft.description || null,
      badge: draft.badge || null,
      link_url: draft.link_url.trim() || "/",
      cta_label: draft.cta_label.trim() || "Saber mais",
      countdown_to: toIso(draft.countdown_to),
      starts_at: toIso(draft.starts_at),
      ends_at: toIso(draft.ends_at),
      active: draft.active,
      show_fireworks: draft.show_fireworks,
    };
    const { error } = draft.id
      ? await supabase.from("site_announcements").update(payload).eq("id", draft.id)
      : await supabase.from("site_announcements").insert(payload);
    setBusy(false);
    if (error) {
      toast({ title: "Erro ao guardar", description: error.message, variant: "destructive" });
      return;
    }
    void logAdminAction(draft.id ? "announcement_update" : "announcement_create", "site_announcements", { title: payload.title });
    setDraft(null);
    refresh();
    toast({ title: "Anúncio guardado" });
  };

  const toggle = async (id: string, active: boolean) => {
    const { error } = await supabase.from("site_announcements").update({ active }).eq("id", id);
    if (error) return toast({ title: "Erro", description: error.message, variant: "destructive" });
    refresh();
    toast({ title: active ? "Anúncio activado" : "Anúncio desactivado" });
  };

  const remove = async (id: string) => {
    if (!confirm("Apagar este anúncio?")) return;
    const { error } = await supabase.from("site_announcements").delete().eq("id", id);
    if (error) return toast({ title: "Erro", description: error.message, variant: "destructive" });
    void logAdminAction("announcement_delete", "site_announcements", { id });
    refresh();
  };

  const extend = async (id: string, field: "countdown_to" | "ends_at", current: string | null, days: number) => {
    const base = current ? new Date(current) : new Date();
    base.setDate(base.getDate() + days);
    const { error } = field === "countdown_to"
      ? await supabase.from("site_announcements").update({ countdown_to: base.toISOString() }).eq("id", id)
      : await supabase.from("site_announcements").update({ ends_at: base.toISOString() }).eq("id", id);
    if (error) return toast({ title: "Erro", description: error.message, variant: "destructive" });
    refresh();
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground">
              <Megaphone className="text-primary" /> Anúncios do site
            </h1>
            <p className="text-sm text-muted-foreground">
              Cartão flutuante na página inicial. Aparece o primeiro anúncio activo e dentro do período.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDraft({ ...EMPTY })}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <Plus size={16} /> Novo anúncio
          </button>
        </div>

        {draft ? (
          <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={label}>Título</label>
              <input className={input} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={label}>Descrição curta</label>
              <input className={input} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
            <div>
              <label className={label}>Etiqueta (ex.: Brevemente, Novidade)</label>
              <input className={input} value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} />
            </div>
            <div>
              <label className={label}>Texto do botão</label>
              <input className={input} value={draft.cta_label} onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={label}>Link (página do site, ex.: /blog, ou endereço completo https://...)</label>
              <input className={input} value={draft.link_url} onChange={(e) => setDraft({ ...draft, link_url: e.target.value })} />
            </div>
            <div>
              <label className={label}>Contagem decrescente até (opcional)</label>
              <input type="datetime-local" className={input} value={draft.countdown_to} onChange={(e) => setDraft({ ...draft, countdown_to: e.target.value })} />
            </div>
            <div />
            <div>
              <label className={label}>Mostrar a partir de (opcional)</label>
              <input type="datetime-local" className={input} value={draft.starts_at} onChange={(e) => setDraft({ ...draft, starts_at: e.target.value })} />
            </div>
            <div>
              <label className={label}>Esconder depois de (opcional)</label>
              <input type="datetime-local" className={input} value={draft.ends_at} onChange={(e) => setDraft({ ...draft, ends_at: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Activo
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.show_fireworks} onChange={(e) => setDraft({ ...draft, show_fireworks: e.target.checked })} /> Efeito de fogo-de-artifício
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <button type="button" disabled={busy} onClick={save} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                {busy ? "A guardar…" : "Guardar"}
              </button>
              <button type="button" onClick={() => setDraft(null)} className="rounded-lg border border-border px-4 py-2 text-sm">
                Cancelar
              </button>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <p className="text-sm text-muted-foreground">A carregar…</p>
        ) : (
          <ul className="space-y-3">
            {rows.map((a) => (
              <li key={a.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Contagem: {fmt(a.countdown_to)} · Início: {fmt(a.starts_at)} · Fim: {fmt(a.ends_at)}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.active ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                    {a.active ? "Activo" : "Desactivado"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <button type="button" onClick={() => toggle(a.id, !a.active)} className="rounded-lg border border-border px-3 py-1.5 font-medium hover:border-primary">
                    {a.active ? "Desactivar" : "Activar"}
                  </button>
                  {a.countdown_to ? (
                    <>
                      <button type="button" onClick={() => extend(a.id, "countdown_to", a.countdown_to, 7)} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">
                        Contagem +7 dias
                      </button>
                      <button type="button" onClick={() => extend(a.id, "countdown_to", a.countdown_to, -7)} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">
                        Contagem −7 dias
                      </button>
                    </>
                  ) : null}
                  <button type="button" onClick={() => extend(a.id, "ends_at", a.ends_at, 7)} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">
                    Prazo +7 dias
                  </button>
                  {a.ends_at ? (
                    <button type="button" onClick={() => extend(a.id, "ends_at", a.ends_at, -7)} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">
                      Prazo −7 dias
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        id: a.id,
                        title: a.title,
                        description: a.description ?? "",
                        badge: a.badge ?? "",
                        link_url: a.link_url,
                        cta_label: a.cta_label,
                        countdown_to: toLocal(a.countdown_to),
                        starts_at: toLocal(a.starts_at),
                        ends_at: toLocal(a.ends_at),
                        active: a.active,
                        show_fireworks: a.show_fireworks,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:border-primary"
                  >
                    <Pencil size={12} /> Editar
                  </button>
                  <button type="button" onClick={() => remove(a.id)} className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-1.5 text-destructive">
                    <Trash2 size={12} /> Apagar
                  </button>
                </div>
              </li>
            ))}
            {rows.length === 0 ? <p className="text-sm text-muted-foreground">Ainda não há anúncios.</p> : null}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAnnouncements;
