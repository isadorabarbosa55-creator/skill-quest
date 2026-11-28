import { useRef, useState, type DragEvent } from "react";
import { Upload, X, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropProps {
  accept: string;
  maxMb: number;
  hint: string;
  file: File | null;
  onChange: (file: File | null) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

function matchesAccept(file: File, accept: string) {
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    if (!r) return false;
    if (r.startsWith(".")) return file.name.toLowerCase().endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

/** Área de "arraste ou clique" com validação de tipo e tamanho. */
export function FileDrop({ accept, maxMb, hint, file, onChange, onError, disabled }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!matchesAccept(f, accept)) return onError?.("Tipo de arquivo não permitido.");
    if (f.size > maxMb * 1024 * 1024) return onError?.(`O arquivo passa de ${maxMb} MB.`);
    onChange(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) pick(e.dataTransfer.files?.[0]);
  };

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-xl border-2 border-primary/30 bg-primary/5 p-3">
        <FileCheck2 className="h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
        </div>
        {!disabled && (
          <button type="button" onClick={() => onChange(null)} className="rounded-lg p-1 hover:bg-muted" aria-label="Remover arquivo">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer",
        dragging ? "border-primary bg-primary/10" : "hover:border-primary/40 hover:bg-primary/5",
        disabled && "opacity-50 pointer-events-none",
      )}
    >
      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
      <p className="text-sm font-medium">Arraste ou clique para enviar</p>
      <p className="text-xs text-muted-foreground mt-1">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
