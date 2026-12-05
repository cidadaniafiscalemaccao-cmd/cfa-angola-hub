import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { logAdminAction } from "@/lib/adminLog";
import { Plus, Pencil, Trash2, Upload, FileText, CheckCircle, Clock, AlertCircle, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { compressImage } from "@/lib/compressImage";

type TransparencyDocument = {
  id: string;
  title: string;
  title_en: string | null;
  title_fr: string | null;
  category: string;
  year: number | null;
  status: string;
  file_url: string | null;
  description: string | null;
  description_en: string | null;
  description_fr: string | null;
  published_at: string | null;
  created_at: string;
};

const categories = [
  { value: "activity_report", label: "Relatório de Actividades" },
  { value: "financial_report", label: "Relatório Financeiro" },
  { value: "statutes", label: "Estatutos" },
  { value: "minutes", label: "Actas" },
  { value: "policy", label: "Políticas" },
];

const statuses = [
  { value: "available", label: "Disponível", icon: CheckCircle, color: "text-green-600" },
  { value: "pending", label: "Em Preparação", icon: Clock, color: "text-amber-600" },
  { value: "planned", label: "Previsto", icon: AlertCircle, color: "text-muted-foreground" },
];

const initialFormState = {
  title: "",
  title_en: "",
  title_fr: "",
  category: "activity_report",
  year: new Date().getFullYear(),
  status: "pending",
  description: "",
  description_en: "",
  description_fr: "",
  file_url: "",
};

const AdminTransparency = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<TransparencyDocument | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [uploading, setUploading] = useState(false);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["admin-transparency-documents"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transparency_documents")
        .select("*")
        .order("year", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TransparencyDocument[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { data: user } = await supabase.auth.getUser();
      const { error } = await supabase.from("transparency_documents").insert({
        ...data,
        title_en: data.title_en || null,
        title_fr: data.title_fr || null,
        description: data.description || null,
        description_en: data.description_en || null,
        description_fr: data.description_fr || null,
        file_url: data.file_url || null,
        year: data.year || null,
        published_at: data.status === "available" ? new Date().toISOString() : null,
        created_by: user?.user?.id,
      });
      if (error) throw error;
      await logAdminAction("create", "transparency_documents", { title: data.title });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-transparency-documents"] });
      toast({ title: "Documento criado com sucesso" });
      closeDialog();
    },
    onError: () => {
      toast({ title: "Erro ao criar documento", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      const { error } = await supabase
        .from("transparency_documents")
        .update({
          ...data,
          title_en: data.title_en || null,
          title_fr: data.title_fr || null,
          description: data.description || null,
          description_en: data.description_en || null,
          description_fr: data.description_fr || null,
          file_url: data.file_url || null,
          year: data.year || null,
          published_at: data.status === "available" ? new Date().toISOString() : null,
        })
        .eq("id", id);
      if (error) throw error;
      await logAdminAction("update", "transparency_documents", { id, title: data.title });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-transparency-documents"] });
      toast({ title: "Documento actualizado com sucesso" });
      closeDialog();
    },
    onError: () => {
      toast({ title: "Erro ao actualizar documento", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (doc: TransparencyDocument) => {
      if (doc.file_url) {
        const path = doc.file_url.split("/transparency/")[1];
        if (path) {
          await supabase.storage.from("transparency").remove([path]);
        }
      }
      const { error } = await supabase.from("transparency_documents").delete().eq("id", doc.id);
      if (error) throw error;
      await logAdminAction("delete", "transparency_documents", { id: doc.id, title: doc.title });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-transparency-documents"] });
      toast({ title: "Documento eliminado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao eliminar documento", variant: "destructive" });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("transparency")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("transparency").getPublicUrl(fileName);
      setFormData((prev) => ({ ...prev, file_url: urlData.publicUrl }));
      toast({ title: "Ficheiro carregado com sucesso" });
    } catch (error) {
      toast({ title: "Erro ao carregar ficheiro", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingDoc(null);
    setFormData(initialFormState);
    setIsDialogOpen(true);
  };

  const openEditDialog = (doc: TransparencyDocument) => {
    setEditingDoc(doc);
    setFormData({
      title: doc.title,
      title_en: doc.title_en || "",
      title_fr: doc.title_fr || "",
      category: doc.category,
      year: doc.year || new Date().getFullYear(),
      status: doc.status,
      description: doc.description || "",
      description_en: doc.description_en || "",
      description_fr: doc.description_fr || "",
      file_url: doc.file_url || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingDoc(null);
    setFormData(initialFormState);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast({ title: "O título é obrigatório", variant: "destructive" });
      return;
    }
    if (editingDoc) {
      updateMutation.mutate({ id: editingDoc.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getCategoryLabel = (value: string) => categories.find((c) => c.value === value)?.label || value;
  const getStatusConfig = (value: string) => statuses.find((s) => s.value === value) || statuses[1];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Documentos de Transparência</h1>
            <p className="text-muted-foreground text-sm">
              Gerir relatórios, estatutos e documentos públicos
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus size={16} className="mr-2" />
            Novo Documento
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : documents.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <FileText size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">Sem documentos</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Adicione o primeiro documento de transparência.
              </p>
              <Button onClick={openCreateDialog}>
                <Plus size={16} className="mr-2" />
                Adicionar Documento
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => {
              const status = getStatusConfig(doc.status);
              const StatusIcon = status.icon;
              return (
                <Card key={doc.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                          <FileText size={20} className="text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-semibold text-sm">{doc.title}</h3>
                            {doc.year && <Badge variant="secondary">{doc.year}</Badge>}
                            <Badge variant="outline">{getCategoryLabel(doc.category)}</Badge>
                          </div>
                          {doc.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                              {doc.description}
                            </p>
                          )}
                          <div className={`flex items-center gap-1 text-xs ${status.color}`}>
                            <StatusIcon size={12} />
                            <span>{status.label}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(doc)}>
                          <Pencil size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            if (confirm("Eliminar este documento?")) {
                              deleteMutation.mutate(doc);
                            }
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingDoc ? "Editar Documento" : "Novo Documento"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4">
              <div>
                <Label htmlFor="title">Título (PT) *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Relatório de Actividades 2025"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title_en">Título (EN)</Label>
                  <Input
                    id="title_en"
                    value={formData.title_en}
                    onChange={(e) => setFormData((p) => ({ ...p, title_en: e.target.value }))}
                    placeholder="Activity Report 2025"
                  />
                </div>
                <div>
                  <Label htmlFor="title_fr">Título (FR)</Label>
                  <Input
                    id="title_fr"
                    value={formData.title_fr}
                    onChange={(e) => setFormData((p) => ({ ...p, title_fr: e.target.value }))}
                    placeholder="Rapport d'Activités 2025"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="category">Categoria</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData((p) => ({ ...p, category: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="year">Ano</Label>
                  <Input
                    id="year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData((p) => ({ ...p, year: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="status">Estado</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData((p) => ({ ...p, status: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="description">Descrição (PT)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Breve descrição do documento..."
                  rows={2}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="description_en">Descrição (EN)</Label>
                  <Textarea
                    id="description_en"
                    value={formData.description_en}
                    onChange={(e) => setFormData((p) => ({ ...p, description_en: e.target.value }))}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="description_fr">Descrição (FR)</Label>
                  <Textarea
                    id="description_fr"
                    value={formData.description_fr}
                    onChange={(e) => setFormData((p) => ({ ...p, description_fr: e.target.value }))}
                    rows={2}
                  />
                </div>
              </div>
              <div>
                <Label>Ficheiro (PDF)</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="flex-1"
                  />
                  {uploading && (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  )}
                </div>
                {formData.file_url && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <CheckCircle size={14} className="text-green-600" />
                    <a
                      href={formData.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline truncate max-w-xs"
                    >
                      {formData.file_url.split("/").pop()}
                    </a>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setFormData((p) => ({ ...p, file_url: "" }))}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? "A guardar..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminTransparency;
