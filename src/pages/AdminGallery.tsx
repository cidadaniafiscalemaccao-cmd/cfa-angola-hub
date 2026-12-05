import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Pencil, Trash2, CheckCircle } from "lucide-react";
import { compressImage } from "@/lib/compressImage";
import { logAdminAction } from "@/lib/adminLog";

type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  media_type: string;
  media_url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  external_link: string | null;
  event_date: string | null;
  featured: boolean;
  sort_order: number;
  created_at: string;
};

const emptyForm = {
  title: "",
  description: "",
  category: "event" as string,
  media_type: "image" as string,
  media_url: "",
  thumbnail_url: "",
  alt_text: "",
  external_link: "",
  event_date: "",
  featured: false,
  sort_order: 0,
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const AdminGallery = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as GalleryItem[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof emptyForm & { id?: string }) => {
      const payload: any = {
        title: values.title,
        description: values.description || null,
        category: values.category,
        media_type: values.media_type,
        media_url: values.media_url,
        thumbnail_url: values.thumbnail_url || null,
        alt_text: values.alt_text || null,
        external_link: values.external_link || null,
        event_date: values.event_date || null,
        featured: values.featured,
        sort_order: values.sort_order,
      };

      if (values.id) {
        const { error } = await supabase.from("gallery_items").update(payload).eq("id", values.id);
        if (error) throw error;
      } else {
        payload.created_by = user?.id;
        const { error } = await supabase.from("gallery_items").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["admin-gallery"] });
      qc.invalidateQueries({ queryKey: ["gallery-items"] });
      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      setPreviewUrl(null);
      const action = variables.id ? "gallery_update" : "gallery_create";
      logAdminAction(action, "gallery_items", { title: variables.title });
      toast({ title: "Guardado com sucesso" });
    },
    onError: (err: any) => {
      toast({ title: "Erro ao guardar", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("gallery_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["admin-gallery"] });
      qc.invalidateQueries({ queryKey: ["gallery-items"] });
      logAdminAction("gallery_delete", "gallery_items", { id });
      toast({ title: "Item eliminado" });
    },
  });

  const handleEdit = (item: GalleryItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description || "",
      category: item.category,
      media_type: item.media_type,
      media_url: item.media_url,
      thumbnail_url: item.thumbnail_url || "",
      alt_text: item.alt_text || "",
      external_link: item.external_link || "",
      event_date: item.event_date || "",
      featured: item.featured,
      sort_order: item.sort_order,
    });
    setPreviewUrl(item.media_url);
    setOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ title: "Ficheiro muito grande", description: "O tamanho máximo é 10MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    try {
      // Compress image
      setUploadProgress(20);
      const compressed = await compressImage(file);
      setUploadProgress(40);

      const path = `${crypto.randomUUID()}.${compressed.type === "image/webp" ? "webp" : "jpg"}`;
      const { error } = await supabase.storage.from("gallery").upload(path, compressed, {
        contentType: compressed.type || "image/jpeg",
        cacheControl: "31536000",
      });

      if (error) throw error;

      setUploadProgress(90);
      const { data: urlData } = supabase.storage.from("gallery").getPublicUrl(path);
      const publicUrl = urlData.publicUrl;

      setForm((f) => ({ ...f, media_url: publicUrl }));
      setPreviewUrl(publicUrl);
      setUploadProgress(100);
      toast({ title: "Imagem carregada com sucesso" });
    } catch (err: any) {
      toast({ title: "Erro no upload", description: err.message, variant: "destructive" });
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.media_url) {
      toast({ title: "URL do media é obrigatório", description: "Faça upload de uma imagem ou insira um URL.", variant: "destructive" });
      return;
    }
    saveMutation.mutate(editingId ? { ...form, id: editingId } : form);
  };

  const resetDialog = () => {
    setEditingId(null);
    setForm(emptyForm);
    setPreviewUrl(null);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Galeria</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetDialog(); }}>
          <DialogTrigger asChild>
            <Button><Plus size={16} className="mr-2" /> Adicionar</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Item" : "Novo Item"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Título *</Label>
                <Input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Categoria *</Label>
                  <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="event">Evento</SelectItem>
                      <SelectItem value="olympiads">Olimpíadas</SelectItem>
                      <SelectItem value="training">Formação</SelectItem>
                      <SelectItem value="partnerships">Parcerias</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Tipo *</Label>
                  <Select value={form.media_type} onValueChange={(v) => setForm((f) => ({ ...f, media_type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Imagem</SelectItem>
                      <SelectItem value="video">Vídeo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Upload section */}
              <div className="space-y-2">
                <Label>Upload de Imagem</Label>
                <Input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                {uploading && (
                  <div className="space-y-1">
                    <Progress value={uploadProgress} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {uploadProgress < 40 ? "A comprimir..." : uploadProgress < 90 ? "A carregar..." : "Quase pronto..."}
                    </p>
                  </div>
                )}
                {previewUrl && !uploading && (
                  <div className="flex items-center gap-2 mt-2">
                    <img src={previewUrl} alt="Preview" className="h-16 w-24 rounded object-cover border border-border" />
                    <span className="text-xs text-primary flex items-center gap-1"><CheckCircle size={14} /> Carregada</span>
                  </div>
                )}
              </div>

              <div>
                <Label>URL do Media (ou YouTube) *</Label>
                <Input required value={form.media_url} onChange={(e) => setForm((f) => ({ ...f, media_url: e.target.value }))} placeholder="https://..." />
              </div>
              <div>
                <Label>URL da Thumbnail (vídeos)</Label>
                <Input value={form.thumbnail_url} onChange={(e) => setForm((f) => ({ ...f, thumbnail_url: e.target.value }))} />
              </div>
              <div>
                <Label>Texto Alternativo</Label>
                <Input value={form.alt_text} onChange={(e) => setForm((f) => ({ ...f, alt_text: e.target.value }))} />
              </div>
              <div>
                <Label>Link Externo</Label>
                <Input value={form.external_link} onChange={(e) => setForm((f) => ({ ...f, external_link: e.target.value }))} placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Data</Label>
                  <Input type="date" value={form.event_date} onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))} />
                </div>
                <div>
                  <Label>Ordem</Label>
                  <Input type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))} />
                <Label>Destaque</Label>
              </div>
              <Button type="submit" className="w-full" disabled={saveMutation.isPending || uploading}>
                {uploading ? "A carregar imagem..." : saveMutation.isPending ? "A guardar..." : "Guardar"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-muted-foreground text-center py-20">Nenhum item na galeria. Adicione o primeiro!</p>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Imagem</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Título</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Categoria</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Ordem</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Destaque</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Acções</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    <img src={item.media_url} alt="" className="h-10 w-14 rounded object-cover bg-muted" />
                  </td>
                  <td className="p-3 font-medium text-foreground">{item.title}</td>
                  <td className="p-3 text-muted-foreground hidden md:table-cell capitalize">{item.category}</td>
                  <td className="p-3 text-muted-foreground hidden md:table-cell">{item.sort_order}</td>
                  <td className="p-3 hidden md:table-cell">{item.featured ? "⭐" : "—"}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => { if (confirm("Eliminar este item?")) deleteMutation.mutate(item.id); }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminGallery;
