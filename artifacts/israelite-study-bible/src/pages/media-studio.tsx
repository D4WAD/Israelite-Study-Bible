import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Palette, ImageIcon, Clapperboard, Sparkles, Download, Trash2, Loader2,
  AlertCircle, Lock, Upload, X, Share2,
} from "lucide-react";
import type { MediaCreation } from "@shared/schema";
import { usePremiumPanels } from "@/hooks/use-premium-panels";

const REFRESH_WHILE_PROCESSING = (data: MediaCreation[] | undefined) =>
  data?.some(c => c.status === "pending" || c.status === "processing") ? 5000 : false;

const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp";
const ALL_ACCEPT = IMAGE_ACCEPT + ",video/mp4,video/quicktime,video/webm";

export default function MediaStudioPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();
  const es = language === "es";
  const { canAccessPanel } = usePremiumPanels();

  const [kind, setKind] = useState<"image" | "video">("image");
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [sceneCount, setSceneCount] = useState("4");
  const [narrate, setNarrate] = useState(false);
  const [backgroundMusic, setBackgroundMusic] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canAccess = !!user && canAccessPanel("media-studio");

  const { data: creations, isLoading } = useQuery<MediaCreation[]>({
    queryKey: ["/api/media"],
    enabled: canAccess,
    refetchInterval: (query) => REFRESH_WHILE_PROCESSING(query.state.data),
  });

  const create = useMutation({
    mutationFn: async () => {
      const form = new FormData();
      form.append("kind", kind);
      form.append("prompt", prompt.trim());
      form.append("title", title.trim());
      if (kind === "video") {
        form.append("sceneCount", sceneCount || "4");
        form.append("narrate", String(narrate));
        form.append("music", String(backgroundMusic));
      }
      for (const f of files) form.append("files", f);
      const res = await fetch("/api/media", { method: "POST", body: form, credentials: "include" });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || `${res.status}`);
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({
        title: es ? "Procesando" : "Processing",
        description: es
          ? "Tu creación se está generando. Aparecerá abajo cuando esté lista."
          : "Your creation is being generated. It will appear below when ready.",
      });
      setPrompt("");
      setTitle("");
      setNarrate(false);
      setBackgroundMusic(false);
      setFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: String(err?.message || err).replace(/^\d+:\s*/, ""),
        variant: "destructive",
      });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/media/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const share = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/media/${id}/share`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: es ? "Compartido con la comunidad" : "Shared to Community" });
    },
    onError: (err: Error) => toast({
      title: es ? "No se pudo compartir" : "Could not share",
      description: err.message.replace(/^\d+:\s*/, ""),
      variant: "destructive",
    }),
  });

  const onPickFiles = (list: FileList | null) => {
    if (!list) return;
    const picked = Array.from(list).slice(0, 4);
    const tooBig = picked.find(f => f.size > 100 * 1024 * 1024);
    if (tooBig) {
      toast({
        title: "Error",
        description: es ? "Cada archivo debe pesar menos de 100MB." : "Each file must be under 100MB.",
        variant: "destructive",
      });
      return;
    }
    setFiles(picked);
  };

  const handleSubmit = () => {
    if (prompt.trim().length < 3) {
      toast({
        title: "Error",
        description: es ? "Describe lo que quieres crear." : "Please describe what you want to create.",
        variant: "destructive",
      });
      return;
    }
    create.mutate();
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
            ? "El Estudio de Medios está disponible solo para usuarios premium y administradores."
            : "Media Studio is available to premium users and admins only."}
        </p>
      </div>
    );
  }

  const statusBadge = (item: MediaCreation) => {
    if (item.status === "ready") return <Badge data-testid={`status-media-${item.id}`}>{es ? "Listo" : "Ready"}</Badge>;
    if (item.status === "error") return <Badge variant="destructive" data-testid={`status-media-${item.id}`}>Error</Badge>;
    return (
      <Badge variant="secondary" data-testid={`status-media-${item.id}`}>
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        {es ? "Procesando" : "Processing"}
      </Badge>
    );
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3">
        <Palette className="w-7 h-7 text-primary" />
        <div>
          <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">
            {es ? "Estudio de Medios" : "Media Studio"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {es
              ? "Crea imágenes y videos con IA fieles a la doctrina Israelita Hebrea."
              : "Create AI images and videos faithful to Hebrew Israelite doctrine."}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif">{es ? "Nueva creación" : "New creation"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={kind} onValueChange={v => { setKind(v as "image" | "video"); setFiles([]); if (fileInputRef.current) fileInputRef.current.value = ""; }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="image" data-testid="tab-image">
                <ImageIcon className="w-4 h-4 mr-2" />
                {es ? "Imagen" : "Picture"}
              </TabsTrigger>
              <TabsTrigger value="video" data-testid="tab-video">
                <Clapperboard className="w-4 h-4 mr-2" />
                {es ? "Video" : "Video"}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="image" className="pt-2">
              <p className="text-xs text-muted-foreground">
                {es
                  ? "Describe la escena bíblica. Opcional: sube hasta 4 fotos para transformarlas según la doctrina."
                  : "Describe the biblical scene. Optional: upload up to 4 pictures to transform them according to doctrine."}
              </p>
            </TabsContent>
            <TabsContent value="video" className="space-y-3 pt-2">
              <p className="text-xs text-muted-foreground">
                {es
                  ? "La IA planifica escenas, genera las imágenes y las une en un video con movimiento. Opcional: sube fotos y clips (máx. 4) para incluirlos."
                  : "AI plans the scenes, generates the artwork, and joins them into a moving video. Optional: upload pictures and clips (max 4) to include them."}
              </p>
              <div className="space-y-2">
                <Label htmlFor="scene-count">{es ? "Escenas generadas por IA (1-6)" : "AI-generated scenes (1-6)"}</Label>
                <Input
                  id="scene-count"
                  type="number"
                  min={1}
                  max={6}
                  value={sceneCount}
                  onChange={e => setSceneCount(e.target.value)}
                  className="w-24"
                  data-testid="input-scene-count"
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border p-3">
                <div className="space-y-0.5">
                  <Label htmlFor="narrate-video">{es ? "Narrar este video" : "Narrate this video"}</Label>
                  <p className="text-xs text-muted-foreground">
                    {es
                      ? "Añade una narración de IA basada en tu descripción y las escenas."
                      : "Add AI narration based on your description and the generated scenes."}
                  </p>
                </div>
                <Switch
                  id="narrate-video"
                  checked={narrate}
                  onCheckedChange={setNarrate}
                  data-testid="switch-narrate-video"
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border p-3">
                <div className="space-y-0.5">
                  <Label htmlFor="background-music">{es ? "Añadir música de fondo" : "Add background music"}</Label>
                  <p className="text-xs text-muted-foreground">
                    {es
                      ? "Añade una pista instrumental ambiental suave y mantiene clara la narración."
                      : "Add a gentle ambient instrumental bed while keeping narration clear."}
                  </p>
                </div>
                <Switch
                  id="background-music"
                  checked={backgroundMusic}
                  onCheckedChange={setBackgroundMusic}
                  data-testid="switch-background-music"
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="space-y-2">
            <Label htmlFor="media-prompt">{es ? "Descripción" : "Description"}</Label>
            <Textarea
              id="media-prompt"
              rows={3}
              maxLength={2000}
              placeholder={es
                ? "Ej.: Moisés (Mashah) separando el Mar Rojo mientras los israelitas cruzan..."
                : "E.g.: Moses (Mashah) parting the Red Sea as the Israelites cross over..."}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              data-testid="input-media-prompt"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="media-title">{es ? "Título (opcional)" : "Title (optional)"}</Label>
            <Input
              id="media-title"
              value={title}
              maxLength={120}
              onChange={e => setTitle(e.target.value)}
              data-testid="input-media-title"
            />
          </div>

          <div className="space-y-2">
            <Label>{kind === "image"
              ? (es ? "Fotos de entrada (opcional)" : "Input pictures (optional)")
              : (es ? "Fotos y videos de entrada (opcional)" : "Input pictures & videos (optional)")}
            </Label>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={kind === "image" ? IMAGE_ACCEPT : ALL_ACCEPT}
              className="hidden"
              onChange={e => onPickFiles(e.target.files)}
              data-testid="input-media-files"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                data-testid="button-upload-files"
              >
                <Upload className="w-4 h-4 mr-2" />
                {es ? "Subir archivos" : "Upload files"}
              </Button>
              {files.map((f, i) => (
                <Badge key={i} variant="secondary" className="max-w-[180px]">
                  <span className="truncate">{f.name}</span>
                  <button
                    type="button"
                    className="ml-1 shrink-0"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    data-testid={`button-remove-file-${i}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {es
                ? "Hasta 4 archivos, 100MB cada uno. Imágenes PNG/JPG/WebP; videos MP4/MOV/WebM."
                : "Up to 4 files, 100MB each. PNG/JPG/WebP images; MP4/MOV/WebM videos."}
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={create.isPending}
            className="w-full"
            data-testid="button-create-media"
          >
            {create.isPending
              ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              : <Sparkles className="w-4 h-4 mr-2" />}
            {kind === "image"
              ? (es ? "Crear imagen" : "Create picture")
              : (es ? "Crear video" : "Create video")}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">{es ? "Mis creaciones" : "My creations"}</h2>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : !creations?.length ? (
          <p className="text-muted-foreground text-sm" data-testid="text-no-media">
            {es ? "Aún no tienes creaciones." : "You have no creations yet."}
          </p>
        ) : (
          creations.map(item => (
            <Card key={item.id} data-testid={`card-media-${item.id}`}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium truncate" data-testid={`text-media-title-${item.id}`}>
                      {item.title || (item.kind === "video" ? (es ? "Video" : "Video") : (es ? "Imagen" : "Picture"))}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{item.prompt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(item)}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (window.confirm(es ? "¿Eliminar esta creación y cualquier publicación compartida?" : "Delete this creation and any shared Community post?")) remove.mutate(item.id);
                      }}
                      disabled={remove.isPending}
                      data-testid={`button-delete-media-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {item.status === "error" && (
                  <div className="flex items-start gap-2 text-sm text-destructive">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span data-testid={`text-media-error-${item.id}`}>{item.error}</span>
                  </div>
                )}

                {item.status === "ready" && (
                  <div className="space-y-2">
                    {item.kind === "video" ? (
                      <video
                        controls
                        preload="metadata"
                        className="w-full rounded-md max-h-80 bg-black"
                        src={`/api/media/${item.id}/file`}
                        data-testid={`video-media-${item.id}`}
                      />
                    ) : (
                      <img
                        className="w-full rounded-md max-h-96 object-contain bg-muted"
                        src={`/api/media/${item.id}/file`}
                        alt={item.title || item.prompt.slice(0, 60)}
                        loading="lazy"
                        data-testid={`img-media-${item.id}`}
                      />
                    )}
                    <Button variant="outline" size="sm" asChild data-testid={`button-download-media-${item.id}`}>
                      <a href={`/api/media/${item.id}/file?download=1`}>
                        <Download className="w-4 h-4 mr-2" />
                        {es ? "Descargar" : "Download"}
                      </a>
                    </Button>
                    {(user?.isPremium || user?.isAdmin) && <Button variant="outline" size="sm" className="ml-2"
                      disabled={share.isPending}
                      data-testid={`button-share-media-${item.id}`}
                      onClick={() => {
                        if (window.confirm(es
                          ? "¿Publicar esta creación, su título y descripción para todos en la comunidad?"
                          : "Publish this creation, its title and description for everyone in the Community?")) share.mutate(item.id);
                      }}>
                      <Share2 className="w-4 h-4 mr-2" />
                      {share.isPending && share.variables === item.id
                        ? (es ? "Compartiendo..." : "Sharing...")
                        : (es ? "Compartir con la comunidad" : "Share to Community")}
                    </Button>}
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
