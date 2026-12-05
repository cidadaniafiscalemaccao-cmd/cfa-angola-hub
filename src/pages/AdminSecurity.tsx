import AdminLayout from "@/components/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Shield, AlertTriangle, AlertCircle, Info } from "lucide-react";

interface SecurityEvent {
  id: string;
  event_type: string;
  severity: "info" | "warning" | "critical";
  ip_address: string | null;
  user_agent: string | null;
  route: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

const SeverityIcon = ({ s }: { s: string }) => {
  if (s === "critical") return <AlertCircle className="text-destructive" size={16} />;
  if (s === "warning") return <AlertTriangle className="text-yellow-600" size={16} />;
  return <Info className="text-muted-foreground" size={16} />;
};

const AdminSecurity = () => {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("security_events" as any)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      setEvents((data as any) || []);
      setLoading(false);
    })();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="text-primary" size={24} />
          <h1 className="font-heading text-2xl font-bold text-foreground">Eventos de Segurança</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Últimos 100 eventos. Logins falhados, acessos à área de gestão, bloqueios por brute-force e submissões de formulários.
        </p>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : events.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">Sem eventos registados.</p>
        ) : (
          <div className="rounded-lg border border-border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead>Rota</TableHead>
                  <TableHead>Detalhes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell><SeverityIcon s={e.severity} /></TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {format(new Date(e.created_at), "dd/MM/yyyy HH:mm:ss")}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{e.event_type}</TableCell>
                    <TableCell className="font-mono text-xs">{e.ip_address ?? "-"}</TableCell>
                    <TableCell className="text-xs">{e.route ?? "-"}</TableCell>
                    <TableCell>
                      <pre className="text-xs text-muted-foreground max-w-md overflow-auto">
                        {e.metadata && Object.keys(e.metadata).length ? JSON.stringify(e.metadata) : "-"}
                      </pre>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSecurity;