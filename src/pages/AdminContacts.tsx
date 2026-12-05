import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, Mail, Eye, EyeOff, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";

type FilterTab = "all" | "newsletter";

const AdminContacts = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<FilterTab>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ["admin-contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filtered = useMemo(
    () => (tab === "newsletter" ? contacts.filter((c: any) => c.newsletter) : contacts),
    [contacts, tab]
  );

  const stats = useMemo(() => ({
    total: contacts.length,
    unread: contacts.filter((c: any) => !c.is_read).length,
    newsletter: contacts.filter((c: any) => c.newsletter).length,
  }), [contacts]);

  const toggleRead = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase
        .from("contact_submissions")
        .update({ is_read: !is_read })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
      logAdminAction("contact_toggle_read", "contact_submissions", { id: variables.id, newState: !variables.is_read });
    },
  });

  const bulkToggleRead = useMutation({
    mutationFn: async (markRead: boolean) => {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from("contact_submissions")
        .update({ is_read: markRead })
        .in("id", ids);
      if (error) throw error;
    },
    onSuccess: (_data, markRead) => {
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
      logAdminAction("contact_bulk_toggle", "contact_submissions", { count: selectedIds.size, markRead });
      setSelectedIds(new Set());
    },
  });

  const allSelected = filtered.length > 0 && filtered.every((c: any) => selectedIds.has(c.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((c: any) => c.id)));
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const copyEmails = () => {
    const emails = filtered
      .filter((c: any) => selectedIds.has(c.id))
      .map((c: any) => c.email);
    if (emails.length === 0) return;
    navigator.clipboard.writeText(emails.join(", "));
    toast({ title: `${emails.length} email(s) copiado(s)` });
  };

  const copyAllNewsletterEmails = () => {
    const emails = contacts.filter((c: any) => c.newsletter).map((c: any) => c.email);
    if (emails.length === 0) return;
    navigator.clipboard.writeText(emails.join(", "));
    toast({ title: `${emails.length} email(s) newsletter copiado(s)` });
  };

  return (
    <AdminLayout>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Mensagens de Contacto</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-primary">{stats.unread}</p>
          <p className="text-xs text-muted-foreground">Não lidas</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-accent">{stats.newsletter}</p>
          <p className="text-xs text-muted-foreground">Newsletter</p>
        </div>
      </div>

      {/* Tabs + Actions */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          onClick={() => { setTab("all"); setSelectedIds(new Set()); }}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
        >
          Todas ({stats.total})
        </button>
        <button
          onClick={() => { setTab("newsletter"); setSelectedIds(new Set()); }}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === "newsletter" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
        >
          <Mail size={14} className="inline mr-1" /> Newsletter ({stats.newsletter})
        </button>

        <div className="flex-1" />

        {selectedIds.size > 0 && (
          <>
            <button onClick={copyEmails} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">
              <Copy size={14} /> Copiar emails ({selectedIds.size})
            </button>
            <button onClick={() => bulkToggleRead.mutate(true)} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">
              <Eye size={14} /> Marcar lidas
            </button>
            <button onClick={() => bulkToggleRead.mutate(false)} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">
              <EyeOff size={14} /> Marcar não lidas
            </button>
          </>
        )}

        {tab === "newsletter" && (
          <button onClick={copyAllNewsletterEmails} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-colors">
            <Copy size={14} /> Copiar todos newsletter
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground text-center py-20">Nenhuma mensagem encontrada.</p>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="p-3 w-10">
                  <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
                </th>
                <th className="text-left p-3 font-medium text-muted-foreground">Estado</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Data</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Nome</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Email</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Assunto</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Mensagem</th>
                <th className="p-3 w-10" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: any) => (
                <>
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3">
                      <Checkbox checked={selectedIds.has(c.id)} onCheckedChange={() => toggleOne(c.id)} />
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleRead.mutate({ id: c.id, is_read: c.is_read })}
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                          c.is_read
                            ? "bg-muted text-muted-foreground hover:bg-muted/80"
                            : "bg-primary/10 text-primary hover:bg-primary/20"
                        }`}
                      >
                        {c.is_read ? "Lida" : "Não lida"}
                      </button>
                      {c.newsletter && (
                        <span className="ml-1 inline-flex items-center rounded-full bg-accent/10 text-accent px-2 py-0.5 text-xs font-medium">
                          <Mail size={10} className="mr-0.5" /> NL
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">
                      {format(new Date(c.created_at), "d MMM yyyy", { locale: pt })}
                    </td>
                    <td className="p-3 font-medium text-foreground">{c.name}</td>
                    <td className="p-3 text-muted-foreground hidden md:table-cell">{c.email}</td>
                    <td className="p-3 text-muted-foreground hidden md:table-cell">{c.subject}</td>
                    <td className="p-3 text-muted-foreground max-w-xs truncate">{c.message}</td>
                    <td className="p-3">
                      <button onClick={() => setExpandedId(expandedId === c.id ? null : c.id)} className="text-muted-foreground hover:text-foreground">
                        {expandedId === c.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </td>
                  </tr>
                  {expandedId === c.id && (
                    <tr key={`${c.id}-expand`} className="bg-muted/20">
                      <td colSpan={8} className="p-4">
                        <div className="text-sm text-foreground whitespace-pre-wrap max-w-3xl">{c.message}</div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          <strong>Email:</strong> {c.email} · <strong>Newsletter:</strong> {c.newsletter ? "Sim" : "Não"}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminContacts;
