import { useEffect, useState } from "react";
import { CalendarCheck, Download, TrendingUp, Loader2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  created_at: string;
  user_agent_family: string | null;
  referrer: string | null;
  locale: string | null;
};

const AdminWorkshop = () => {
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [today, setToday] = useState(0);
  const [week, setWeek] = useState(0);
  const [daily, setDaily] = useState<{ date: string; count: number }[]>([]);
  const [recent, setRecent] = useState<Row[]>([]);

  useEffect(() => {
    (async () => {
      const now = new Date();
      const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
      const startWeek = new Date(now); startWeek.setDate(now.getDate() - 6); startWeek.setHours(0, 0, 0, 0);
      const start30 = new Date(now); start30.setDate(now.getDate() - 29); start30.setHours(0, 0, 0, 0);

      const [totalRes, todayRes, weekRes, dailyRes, recentRes] = await Promise.all([
        supabase.from("program_downloads").select("*", { count: "exact", head: true }).eq("program_id", "workshop-2026"),
        supabase.from("program_downloads").select("*", { count: "exact", head: true }).eq("program_id", "workshop-2026").gte("created_at", startToday.toISOString()),
        supabase.from("program_downloads").select("*", { count: "exact", head: true }).eq("program_id", "workshop-2026").gte("created_at", startWeek.toISOString()),
        supabase.from("program_downloads").select("created_at").eq("program_id", "workshop-2026").gte("created_at", start30.toISOString()),
        supabase.from("program_downloads").select("id, created_at, user_agent_family, referrer, locale").eq("program_id", "workshop-2026").order("created_at", { ascending: false }).limit(20),
      ]);

      setTotal(totalRes.count || 0);
      setToday(todayRes.count || 0);
      setWeek(weekRes.count || 0);

      const buckets: Record<string, number> = {};
      for (let i = 0; i < 30; i++) {
        const d = new Date(start30); d.setDate(start30.getDate() + i);
        buckets[d.toISOString().slice(0, 10)] = 0;
      }
      (dailyRes.data || []).forEach((r: any) => {
        const k = new Date(r.created_at).toISOString().slice(0, 10);
        if (k in buckets) buckets[k]++;
      });
      setDaily(Object.entries(buckets).map(([date, count]) => ({ date, count })));

      setRecent((recentRes.data as Row[]) || []);
      setLoading(false);
    })();
  }, []);

  const maxDaily = Math.max(1, ...daily.map((d) => d.count));

  return (
    <AdminLayout>
      <div className="max-w-5xl">
        <div className="flex items-center gap-3 mb-6">
          <CalendarCheck className="text-primary" size={28} />
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Workshop — Indicadores</h1>
            <p className="text-sm text-muted-foreground">I Workshop de Educação Fiscal e Cidadania Jovem · Programa Oficial</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm"><Loader2 className="animate-spin" size={16}/> A carregar...</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3 mb-8">
              <KpiCard label="Total acumulado" value={total} icon={<Download size={18} />} highlight />
              <KpiCard label="Hoje" value={today} icon={<TrendingUp size={18} />} />
              <KpiCard label="Últimos 7 dias" value={week} icon={<TrendingUp size={18} />} />
            </div>

            <div className="rounded-xl border border-border bg-card p-5 mb-8">
              <h2 className="font-heading font-bold text-foreground mb-4">Downloads nos últimos 30 dias</h2>
              <div className="flex items-end gap-1 h-32">
                {daily.map((d) => (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1" title={`${d.date}: ${d.count}`}>
                    <div
                      className="w-full bg-primary rounded-sm transition-all hover:bg-primary/80"
                      style={{ height: `${(d.count / maxDaily) * 100}%`, minHeight: d.count > 0 ? 4 : 1 }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                <span>{daily[0]?.date.slice(5)}</span>
                <span>{daily[daily.length - 1]?.date.slice(5)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-heading font-bold text-foreground mb-4">Últimos downloads</h2>
              {recent.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem downloads registados ainda.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b border-border">
                        <th className="pb-2">Data / Hora</th>
                        <th className="pb-2">Dispositivo</th>
                        <th className="pb-2">Origem</th>
                        <th className="pb-2">Idioma</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map((r) => (
                        <tr key={r.id} className="border-b border-border/50 last:border-0">
                          <td className="py-2 tabular-nums text-foreground">{new Date(r.created_at).toLocaleString("pt-PT")}</td>
                          <td className="py-2 text-muted-foreground">{r.user_agent_family || "—"}</td>
                          <td className="py-2 text-muted-foreground truncate max-w-[240px]">{r.referrer || "—"}</td>
                          <td className="py-2 text-muted-foreground uppercase">{r.locale || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

const KpiCard = ({ label, value, icon, highlight }: { label: string; value: number; icon: React.ReactNode; highlight?: boolean }) => (
  <div className={`rounded-xl border p-5 ${highlight ? "border-primary/40 bg-primary/5" : "border-border bg-card"}`}>
    <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
      {icon} {label}
    </div>
    <p className="mt-2 font-heading text-3xl font-bold text-foreground tabular-nums">{value.toLocaleString("pt-PT")}</p>
  </div>
);

export default AdminWorkshop;