import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Film, Scissors, Sparkles, Download, Trash2, Loader2, AlertCircle, Lock,
} from "lucide-react";
import type { VideoClip } from "@shared/schema";
import { usePremiumPanels } from "@/hooks/use-premium-panels";

function parseTimeToSeconds(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed);
  const parts = trimmed.split(":").map(p => p.trim());
  if (parts.some(p => !/^\d+$/.test(p))) return null;
  if (parts.length === 2) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (parts.length === 3) return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
  return null;
}

function formatSeconds(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

const REFRESH_WHILE_PROCESSING = (data: VideoClip[] | undefined) =>
  data?.some(c => c.status === "pending" || c.status === "processing") ? 4000 : false;

export default function ClipStudioPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();
  const es = language === "es";
  const { canAccessPanel } = usePremiumPanels();

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [mode, setMode] = useState<"manual" | "ai">("manual");
  const [aiCount, setAiCount] = useState("3");

  const canAccess = !!user && canAccessPanel("clip-studio");

  const { data: clips, isLoading: clipsLoading } = useQuery<VideoClip[]>({
    queryKey: ["/api/clips"],
    enabled: canAccess,
    refetchInterval: (query) => REFRESH_WHILE_PROCESSING(query.state.data),
  });

  const createClip = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/clips", body);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clips"] });
      toast({
        title: es ? "Procesando" : "Processing",
        description: es
          ? "Tu clip se está generando. Aparecerá abajo cuando esté listo."
          : "Your clip is being generated. It will appear below when ready.",
      });
      setTitle("");
      setStartTime("");
      setEndTime("");
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: String(err?.message || err).replace(/^\d+:\s*/, ""),
        variant: "destructive",
      });
    },
  });

  const deleteClip = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/clips/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/clips"] }),
  });

  const handleSubmit = () => {
    if (!url.trim()) {
      toast({
        title: "Error",
        description: es ? "Ingresa un enlace de video." : "Please enter a video link.",
        variant: "destructive",
      });
      return;
    }
    if (mode === "manual") {
      const start = parseTimeToSeconds(startTime);
      const end = parseTimeToSeconds(endTime);
      if (start === null || end === null || end <= start) {
        toast({
          title: "Error",
          description: es
            ? "Ingresa tiempos válidos de inicio y fin (por ejemplo 1:30 y 2:45)."
            : "Enter valid start and end times (for example 1:30 and 2:45).",
          variant: "destructive",
        });
        return;
      }
      createClip.mutate({ sourceUrl: url.trim(), mode: "manual", title: title.trim(), startSec: start, endSec: end });
    } else {
      createClip.mutate({ sourceUrl: url.trim(), mode: "ai", title: title.trim(), count: parseInt(aiCount) || 3 });
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-4">
        <Lock className="w-12 h-12 mx-auto text-muted-foreground" />
        <h1 className="font-serif text-2xl font-bold" data-testid="text-access-denied">
          {es ? "Acceso Premium" : "Premium Access"}
        </h1>
        <p className="text-muted-foreground">
          {es
            ? "El Estudio de Clips está disponible solo para usuarios premium y administradores."
            : "Clip Studio is available to premium users and admins only."}
        </p>
      </div>
    );
  }

  const statusBadge = (clip: VideoClip) => {
    if (clip.status === "ready") return <Badge data-testid={`status-clip-${clip.id}`}>{es ? "Listo" : "Ready"}</Badge>;
    if (clip.status === "error") return <Badge variant="destructive" data-testid={`status-clip-${clip.id}`}>Error</Badge>;
    return (
      <Badge variant="secondary" data-testid={`status-clip-${clip.id}`}>
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        {es ? "Procesando" : "Processing"}
      </Badge>
    );
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3">
        <Film className="w-7 h-7 text-primary" />
        <div>
          <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">
            {es ? "Estudio de Clips" : "Clip Studio"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {es
              ? "Pega un enlace de YouTube o un archivo de video y crea clips."
              : "Paste a YouTube link or a direct video file URL and create clips."}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif">{es ? "Nuevo clip" : "New clip"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="video-url">{es ? "Enlace del video" : "Video link"}</Label>
            <Input
              id="video-url"
              placeholder="https://www.youtube.com/watch?v=... or https://example.com/video.mp4"
              value={url}
              onChange={e => setUrl(e.target.value)}
              data-testid="input-video-url"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clip-title">{es ? "Título (opcional)" : "Title (optional)"}</Label>
            <Input
              id="clip-title"
              value={title}
              maxLength={120}
              onChange={e => setTitle(e.target.value)}
              data-testid="input-clip-title"
            />
          </div>

          <Tabs value={mode} onValueChange={v => setMode(v as "manual" | "ai")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="manual" data-testid="tab-manual">
                <Scissors className="w-4 h-4 mr-2" />
                {es ? "Recorte manual" : "Manual trim"}
              </TabsTrigger>
              <TabsTrigger value="ai" data-testid="tab-ai">
                <Sparkles className="w-4 h-4 mr-2" />
                {es ? "Momentos con IA" : "AI highlights"}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="manual" className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-time">{es ? "Inicio" : "Start"}</Label>
                  <Input
                    id="start-time"
                    placeholder="1:30"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    data-testid="input-start-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-time">{es ? "Fin" : "End"}</Label>
                  <Input
                    id="end-time"
                    placeholder="2:45"
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    data-testid="input-end-time"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {es
                  ? "Usa formato mm:ss o hh:mm:ss. Máximo 3 minutos por clip."
                  : "Use mm:ss or hh:mm:ss format. Maximum 3 minutes per clip."}
              </p>
            </TabsContent>
            <TabsContent value="ai" className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="ai-count">{es ? "Número de clips (1-5)" : "Number of clips (1-5)"}</Label>
                <Input
                  id="ai-count"
                  type="number"
                  min={1}
                  max={5}
                  value={aiCount}
                  onChange={e => setAiCount(e.target.value)}
                  className="w-24"
                  data-testid="input-ai-count"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {es
                  ? "La IA transcribe el video y elige los mejores momentos automáticamente."
                  : "AI transcribes the video and automatically picks the best moments."}
              </p>
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleSubmit}
            disabled={createClip.isPending}
            className="w-full"
            data-testid="button-create-clip"
          >
            {createClip.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : mode === "ai" ? (
              <Sparkles className="w-4 h-4 mr-2" />
            ) : (
              <Scissors className="w-4 h-4 mr-2" />
            )}
            {mode === "ai"
              ? (es ? "Generar momentos con IA" : "Generate AI highlights")
              : (es ? "Crear clip" : "Create clip")}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">{es ? "Mis clips" : "My clips"}</h2>
        {clipsLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : !clips?.length ? (
          <p className="text-muted-foreground text-sm" data-testid="text-no-clips">
            {es ? "Aún no tienes clips." : "You have no clips yet."}
          </p>
        ) : (
          clips.map(clip => (
            <Card key={clip.id} data-testid={`card-clip-${clip.id}`}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium truncate" data-testid={`text-clip-title-${clip.id}`}>
                      {clip.title || (clip.mode === "ai" ? (es ? "Momento IA" : "AI highlight") : (es ? "Clip" : "Clip"))}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{clip.sourceUrl}</p>
                    {clip.status === "ready" && (
                      <p className="text-xs text-muted-foreground">
                        {formatSeconds(clip.startSec)} – {formatSeconds(clip.endSec)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(clip)}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteClip.mutate(clip.id)}
                      disabled={deleteClip.isPending}
                      data-testid={`button-delete-clip-${clip.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {clip.status === "error" && (
                  <div className="flex items-start gap-2 text-sm text-destructive">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span data-testid={`text-clip-error-${clip.id}`}>{clip.error}</span>
                  </div>
                )}

                {clip.status === "ready" && (
                  <div className="space-y-2">
                    <video
                      controls
                      preload="metadata"
                      className="w-full rounded-md max-h-72 bg-black"
                      src={`/api/clips/${clip.id}/file`}
                      data-testid={`video-clip-${clip.id}`}
                    />
                    <Button variant="outline" size="sm" asChild data-testid={`button-download-clip-${clip.id}`}>
                      <a href={`/api/clips/${clip.id}/file?download=1`}>
                        <Download className="w-4 h-4 mr-2" />
                        {es ? "Descargar" : "Download"}
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
