import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDomains, useSaveRow } from "@/lib/api";
import type { CourseRow } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: CourseRow | null;
  nextPosition?: number;
  onSaved?: (course: CourseRow) => void;
}

const NO_DOMAIN = "none";

export function CourseFormDialog({ open, onOpenChange, course, nextPosition = 0, onSaved }: Props) {
  const domains = useDomains();
  const save = useSaveRow("courses");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📘");
  const [domainId, setDomainId] = useState(NO_DOMAIN);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(course?.title ?? "");
    setDescription(course?.description ?? "");
    setIcon(course?.icon ?? "📘");
    setDomainId(course?.domain_id ?? NO_DOMAIN);
    setPublished(course?.published ?? false);
  }, [open, course]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const saved = (await save.mutateAsync({
        id: course?.id,
        title: title.trim(),
        description: description.trim() || null,
        icon: icon.trim() || "📘",
        domain_id: domainId === NO_DOMAIN ? null : domainId,
        published,
        ...(course ? {} : { position: nextPosition }),
      })) as CourseRow;
      toast.success(course ? "Curso atualizado" : "Curso criado");
      onOpenChange(false);
      onSaved?.(saved);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{course ? "Editar curso" : "Novo curso"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-[80px_1fr] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="c-icon">Ícone</Label>
              <Input id="c-icon" value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={4} className="text-center text-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-title">Título *</Label>
              <Input id="c-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Excel do Zero" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-desc">Descrição</Label>
            <Textarea id="c-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="O que o aluno vai aprender" />
          </div>
          <div className="space-y-1.5">
            <Label>Área de habilidade</Label>
            <Select value={domainId} onValueChange={setDomainId}>
              <SelectTrigger>
                <SelectValue placeholder="Escolha a área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_DOMAIN}>Sem área</SelectItem>
                {domains.data?.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.icon} {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center justify-between rounded-xl border p-3">
            <div>
              <p className="text-sm font-medium">Publicado</p>
              <p className="text-xs text-muted-foreground">Alunos só veem cursos publicados</p>
            </div>
            <Switch checked={published} onCheckedChange={setPublished} />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
