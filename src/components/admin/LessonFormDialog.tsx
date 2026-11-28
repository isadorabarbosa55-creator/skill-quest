import { useEffect, useState, type FormEvent } from "react";
import { FileText, Link2, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileDrop } from "@/components/FileDrop";
import { VideoPlayer } from "@/components/VideoPlayer";
import { uploadPublicFile, useSaveRow } from "@/lib/api";
import { parseVideoUrl } from "@/lib/video";
import { LESSON_TYPE_LABEL, XP_BY_TYPE, type LessonRow, type LessonType } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduleId: string;
  lesson?: LessonRow | null;
  nextPosition?: number;
}

export function LessonFormDialog({ open, onOpenChange, moduleId, lesson, nextPosition = 0 }: Props) {
  const save = useSaveRow("lessons");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<LessonType>("lesson");
  const [duration, setDuration] = useState("");
  const [xp, setXp] = useState(String(XP_BY_TYPE.lesson));
  const [videoMode, setVideoMode] = useState<"link" | "upload">("link");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [tutorial, setTutorial] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [taskPrompt, setTaskPrompt] = useState("");
  const [requiresSubmission, setRequiresSubmission] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(lesson?.title ?? "");
    setDescription(lesson?.description ?? "");
    setType(lesson?.type ?? "lesson");
    setDuration(lesson?.duration_minutes ? String(lesson.duration_minutes) : "");
    setXp(String(lesson?.xp_reward ?? XP_BY_TYPE.lesson));
    setVideoUrl(lesson?.video_url ?? "");
    setVideoMode(lesson?.video_url?.includes("/storage/v1/object/public/") ? "upload" : "link");
    setVideoFile(null);
    setTutorial(lesson?.tutorial ?? "");
    setPdfUrl(lesson?.pdf_url ?? null);
    setPdfFile(null);
    setTaskPrompt(lesson?.task_prompt ?? "");
    setRequiresSubmission(lesson?.requires_submission ?? false);
  }, [open, lesson]);

  const onTypeChange = (t: LessonType) => {
    // Ajusta o XP sugerido se o professor ainda não mudou o valor padrão
    if (Number(xp) === XP_BY_TYPE[type]) setXp(String(XP_BY_TYPE[t]));
    setType(t);
  };

  const linkInvalid = videoMode === "link" && videoUrl.trim() !== "" && parseVideoUrl(videoUrl).kind === "none";

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (linkInvalid) return toast.error("Link de vídeo não reconhecido. Use um link do YouTube, Vimeo ou um arquivo .mp4.");
    try {
      let finalVideo = videoUrl.trim() || null;
      if (videoFile) {
        setBusy("Enviando vídeo…");
        finalVideo = await uploadPublicFile("lesson-videos", videoFile);
      }
      let finalPdf = pdfUrl;
      if (pdfFile) {
        setBusy("Enviando PDF…");
        finalPdf = await uploadPublicFile("lesson-files", pdfFile);
      }
      setBusy("Salvando…");
      await save.mutateAsync({
        id: lesson?.id,
        module_id: moduleId,
        title: title.trim(),
        description: description.trim() || null,
        type,
        duration_minutes: duration ? Number(duration) : null,
        xp_reward: Math.max(0, Number(xp) || 0),
        video_url: finalVideo,
        tutorial: tutorial.trim() || null,
        pdf_url: finalPdf,
        task_prompt: taskPrompt.trim() || null,
        requires_submission: requiresSubmission,
        ...(lesson ? {} : { position: nextPosition }),
      });
      toast.success(lesson ? "Atividade atualizada" : "Atividade criada");
      onOpenChange(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const previewUrl = videoMode === "link" ? videoUrl : videoFile ? null : videoUrl;

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lesson ? "Editar atividade" : "Nova atividade"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-5">
          {/* Básico */}
          <div className="space-y-1.5">
            <Label htmlFor="l-title">Título *</Label>
            <Input id="l-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Fórmulas básicas" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="l-desc">Descrição curta</Label>
            <Input id="l-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex.: SOMA, MÉDIA e CONT.SE" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => onTypeChange(v as LessonType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(LESSON_TYPE_LABEL) as LessonType[]).map((t) => (
                    <SelectItem key={t} value={t}>{LESSON_TYPE_LABEL[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="l-dur">Duração (min)</Label>
              <Input id="l-dur" type="number" min={0} value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="l-xp">XP</Label>
              <Input id="l-xp" type="number" min={0} value={xp} onChange={(e) => setXp(e.target.value)} />
            </div>
          </div>

          {/* Vídeo */}
          <div className="space-y-2 rounded-xl border p-4">
            <Label className="text-base font-display font-bold">🎬 Vídeo da atividade</Label>
            <Tabs value={videoMode} onValueChange={(v) => setVideoMode(v as "link" | "upload")}>
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="link"><Link2 className="mr-2 h-4 w-4" /> Link (YouTube / Vimeo)</TabsTrigger>
                <TabsTrigger value="upload"><Upload className="mr-2 h-4 w-4" /> Enviar arquivo</TabsTrigger>
              </TabsList>
              <TabsContent value="link" className="space-y-2">
                <Input
                  value={videoMode === "link" ? videoUrl : ""}
                  onChange={(e) => {
                    setVideoUrl(e.target.value);
                    setVideoFile(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                {linkInvalid && <p className="text-xs text-destructive">Link não reconhecido.</p>}
                <p className="text-xs text-muted-foreground">Dica: no YouTube, deixe o vídeo como "Não listado" para só seus alunos verem pelo link.</p>
              </TabsContent>
              <TabsContent value="upload" className="space-y-2">
                <FileDrop
                  accept="video/mp4,video/webm,video/quicktime"
                  maxMb={50}
                  hint="MP4, WEBM ou MOV até 50 MB"
                  file={videoFile}
                  onChange={(f) => setVideoFile(f)}
                  onError={(m) => toast.error(m)}
                  disabled={!!busy}
                />
                <p className="text-xs text-muted-foreground">Para vídeos longos, prefira o YouTube: o plano gratuito do Supabase limita arquivos a 50 MB.</p>
              </TabsContent>
            </Tabs>
            {previewUrl && parseVideoUrl(previewUrl).kind !== "none" && (
              <div className="pt-2">
                <VideoPlayer url={previewUrl} title={title || "Prévia"} />
              </div>
            )}
          </div>

          {/* Tutorial */}
          <div className="space-y-1.5">
            <Label htmlFor="l-tut">📋 Passo a passo (um passo por linha)</Label>
            <Textarea
              id="l-tut"
              rows={5}
              value={tutorial}
              onChange={(e) => setTutorial(e.target.value)}
              placeholder={"Abra o Excel e crie uma planilha\nDigite os valores na coluna A\nUse =SOMA(A1:A10)"}
            />
          </div>

          {/* PDF */}
          <div className="space-y-2">
            <Label>📄 Material de apoio (PDF)</Label>
            {pdfUrl && !pdfFile ? (
              <div className="flex items-center gap-3 rounded-xl border p-3">
                <FileText className="h-5 w-5 text-primary" />
                <a href={pdfUrl} target="_blank" rel="noreferrer" className="flex-1 truncate text-sm text-primary hover:underline">PDF atual</a>
                <Button type="button" variant="ghost" size="sm" onClick={() => setPdfUrl(null)}>Remover</Button>
              </div>
            ) : (
              <FileDrop accept="application/pdf,.pdf" maxMb={20} hint="PDF até 20 MB" file={pdfFile} onChange={setPdfFile} onError={(m) => toast.error(m)} disabled={!!busy} />
            )}
          </div>

          {/* Tarefa */}
          <div className="space-y-3 rounded-xl border p-4">
            <Label className="text-base font-display font-bold">📝 Tarefa prática</Label>
            <Textarea
              rows={3}
              value={taskPrompt}
              onChange={(e) => setTaskPrompt(e.target.value)}
              placeholder="Ex.: Monte uma planilha de gastos do mês e envie o arquivo."
            />
            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Exigir entrega para concluir</p>
                <p className="text-xs text-muted-foreground">O aluno só ganha o XP depois de enviar a tarefa</p>
              </div>
              <Switch checked={requiresSubmission} onCheckedChange={setRequiresSubmission} />
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" disabled={!!busy} onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={!!busy}>
              {busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {busy}</> : "Salvar atividade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
