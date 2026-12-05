import AdminLayout from "@/components/AdminLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";

type CounterRow = {
  id: string;
  label: string;
  label_en: string | null;
  label_fr: string | null;
  value: number;
  suffix: string;
  sort_order: number;
  visible: boolean;
};

const emptyForm = { label: "", label_en: "", label_fr: "", value: 0, suffix: "", sort_order: 0, visible: true };

const AdminCounters = () => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: counters = [], isLoading } = useQuery({
    queryKey: ["admin-counters"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("impact_counters")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data as CounterRow[];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { label: form.label.trim(), label_en: form.label_en.trim() || null, label_fr: form.label_fr.trim() || null, value: form.value, suffix: form.suffix, sort_order: form.sort_order, visible: form.visible };
      if (editId) {
        const { error } = await supabase.from("impact_counters").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("impact_counters").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-counters"] });
      qc.invalidateQueries({ queryKey: ["impact-counters"] });
      logAdminAction(editId ? "counter_update" : "counter_create", "impact_counters", { label: form.label });
      toast({ title: editId ? "Contador actualizado" : "Contador criado" });
      closeDialog();
    },
    onError: (e: Error) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("impact_counters").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["admin-counters"] });
      qc.invalidateQueries({ queryKey: ["impact-counters"] });
      logAdminAction("counter_delete", "impact_counters", { id });
      toast({ title: "Contador eliminado" });
    },
  });

  const openEdit = (c: CounterRow) => {
    setEditId(c.id);
    setForm({ label: c.label, label_en: c.label_en || "", label_fr: c.label_fr || "", value: c.value, suffix: c.suffix, sort_order: c.sort_order, visible: c.visible });
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setEditId(null);
    setForm(emptyForm);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Contadores de Impacto</h1>
        <Dialog open={open} onOpenChange={(v) => { if (!v) closeDialog(); else setOpen(true); }}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditId(null); setForm(emptyForm); }}>
              <Plus size={16} className="mr-2" /> Adicionar
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? "Editar Contador" : "Novo Contador"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Label (PT)</Label>
                <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} maxLength={100} />
              </div>
              <div>
                <Label>Label (EN)</Label>
                <Input value={form.label_en} onChange={(e) => setForm({ ...form, label_en: e.target.value })} maxLength={100} placeholder="English label" />
              </div>
              <div>
                <Label>Label (FR)</Label>
                <Input value={form.label_fr} onChange={(e) => setForm({ ...form, label_fr: e.target.value })} maxLength={100} placeholder="French label" />
              </div>
              <div>
                <Label>Valor</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: Math.max(0, parseInt(e.target.value) || 0) })}
                  onKeyDown={(e) => { if (["e", "E", ".", ",", "-"].includes(e.key)) e.preventDefault(); }}
                />
              </div>
              <div>
                <Label>Sufixo (ex: +, %)</Label>
                <Input value={form.suffix} onChange={(e) => setForm({ ...form, suffix: e.target.value })} maxLength={5} />
              </div>
              <div>
                <Label>Ordem</Label>
                <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.visible} onCheckedChange={(v) => setForm({ ...form, visible: v })} />
                <Label>Visível no site</Label>
              </div>
              <Button className="w-full" onClick={() => save.mutate()} disabled={!form.label.trim() || save.isPending}>
                {save.isPending ? "A guardar…" : "Guardar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">A carregar…</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ordem</TableHead>
              <TableHead>Label</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Sufixo</TableHead>
              <TableHead>Visível</TableHead>
              <TableHead className="text-right">Acções</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {counters.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.sort_order}</TableCell>
                <TableCell className="font-medium">{c.label}</TableCell>
                <TableCell>{c.value.toLocaleString()}</TableCell>
                <TableCell>{c.suffix || "—"}</TableCell>
                <TableCell>{c.visible ? "Sim" : "Não"}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil size={16} /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove.mutate(c.id)}><Trash2 size={16} /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </AdminLayout>
  );
};

export default AdminCounters;
