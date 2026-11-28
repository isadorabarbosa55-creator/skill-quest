import { PlayCircle } from "lucide-react";
import { parseVideoUrl } from "@/lib/video";

export function VideoPlayer({ url, title }: { url: string | null | undefined; title: string }) {
  const source = parseVideoUrl(url);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl border-2 bg-black/90">
      {source.kind === "youtube" || source.kind === "vimeo" ? (
        <iframe
          src={source.embedUrl}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : source.kind === "file" ? (
        <video src={source.url} controls preload="metadata" className="h-full w-full" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-muted to-muted/60 text-muted-foreground">
          <PlayCircle className="h-12 w-12" />
          <p className="text-sm">Esta atividade ainda não tem vídeo</p>
        </div>
      )}
    </div>
  );
}
