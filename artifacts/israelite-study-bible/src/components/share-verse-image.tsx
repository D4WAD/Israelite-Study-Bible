import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useRef, useCallback, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { Image, Sparkles, Upload, Download, Share2, Loader2 } from "lucide-react";

const PRESET_BACKGROUNDS = [
  { id: "jerusalem-temple", src: "/verse-backgrounds/jerusalem-temple.png", labelKey: "jerusalemTemple" as const },
  { id: "desert-wilderness", src: "/verse-backgrounds/desert-wilderness.png", labelKey: "desertWilderness" as const },
  { id: "ancient-scroll", src: "/verse-backgrounds/ancient-scroll.png", labelKey: "ancientScroll" as const },
  { id: "lion-of-judah", src: "/verse-backgrounds/lion-of-judah.png", labelKey: "lionOfJudah" as const },
  { id: "burning-bush", src: "/verse-backgrounds/burning-bush.png", labelKey: "burningBush" as const },
  { id: "red-sea", src: "/verse-backgrounds/red-sea.png", labelKey: "redSea" as const },
];

interface ShareVerseImageProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  verseText: string;
  verseRef: string;
  verseLink: string;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function cleanVerseText(text: string): string {
  return text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1").trim();
}

function renderVerseImage(
  canvas: HTMLCanvasElement,
  bgImage: HTMLImageElement,
  verseText: string,
  verseRef: string,
  appLabel: string
) {
  verseText = cleanVerseText(verseText);
  const W = 1200;
  const H = 900;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const imgRatio = bgImage.naturalWidth / bgImage.naturalHeight;
  const canvasRatio = W / H;
  let sx = 0, sy = 0, sw = bgImage.naturalWidth, sh = bgImage.naturalHeight;
  if (imgRatio > canvasRatio) {
    sw = bgImage.naturalHeight * canvasRatio;
    sx = (bgImage.naturalWidth - sw) / 2;
  } else {
    sh = bgImage.naturalWidth / canvasRatio;
    sy = (bgImage.naturalHeight - sh) / 2;
  }
  ctx.drawImage(bgImage, sx, sy, sw, sh, 0, 0, W, H);

  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.fillRect(0, 0, W, H);

  const pad = 80;
  const maxTextW = W - pad * 2;

  let fontSize = 38;
  if (verseText.length > 300) fontSize = 30;
  else if (verseText.length > 200) fontSize = 34;

  ctx.font = `italic ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const lines = wrapText(ctx, `"${verseText}"`, maxTextW);
  const lineHeight = fontSize * 1.5;
  const totalTextH = lines.length * lineHeight;
  const startY = (H - totalTextH - 60) / 2;

  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, startY + i * lineHeight);
  });

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.font = `bold 28px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = "#e2c97e";
  ctx.fillText(`— ${verseRef}`, W / 2, startY + totalTextH + 24);

  ctx.font = `16px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  ctx.fillText(appLabel, W / 2, H - 40);
}

export default function ShareVerseImage({
  open,
  onOpenChange,
  verseText,
  verseRef,
  verseLink,
}: ShareVerseImageProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedBg, setSelectedBg] = useState<string | null>(null);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);

  const activeBgUrl = customBgUrl || selectedBg;

  const drawPreview = useCallback((bgUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      renderVerseImage(canvas, img, verseText, verseRef, "Israelite Study Bible");
      setPreviewReady(true);
    };
    img.src = bgUrl;
  }, [verseText, verseRef]);

  useEffect(() => {
    if (activeBgUrl && open) {
      setPreviewReady(false);
      drawPreview(activeBgUrl);
    }
  }, [activeBgUrl, open, drawPreview]);

  useEffect(() => {
    if (open && !selectedBg && !customBgUrl) {
      setSelectedBg(PRESET_BACKGROUNDS[0].src);
    }
  }, [open, selectedBg, customBgUrl]);

  useEffect(() => {
    if (!open) {
      setCustomBgUrl(null);
      setAiPrompt("");
      setPreviewReady(false);
    }
  }, [open]);

  const handleSelectPreset = (src: string) => {
    setCustomBgUrl(null);
    setSelectedBg(src);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomBgUrl(reader.result as string);
      setSelectedBg(null);
      toast({ title: t.read.imageUploaded });
    };
    reader.readAsDataURL(file);
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${aiPrompt.trim()}, biblical Hebrew Israelite style, cinematic, dramatic lighting, no text no words no letters`,
          size: "1024x1024",
        }),
      });
      if (!res.ok) throw new Error("Failed to generate");
      const data = await res.json();
      if (data.b64_json) {
        setCustomBgUrl(`data:image/png;base64,${data.b64_json}`);
        setSelectedBg(null);
      }
    } catch {
      toast({ title: "Failed to generate image", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const getCanvasBlob = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) return reject(new Error("No canvas"));
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create blob"));
      }, "image/png");
    });
  };

  const handleDownload = async () => {
    try {
      const blob = await getCanvasBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${verseRef.replace(/\s+/g, "_")}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: t.read.verseImageDownloaded });
    } catch { /* noop */ }
  };

  const handleShare = async () => {
    try {
      const blob = await getCanvasBlob();
      const file = new File([blob], `${verseRef.replace(/\s+/g, "_")}.png`, { type: "image/png" });
      const shareData: ShareData = {
        title: verseRef,
        text: `${verseRef}\n\n${verseLink}\n\n— Israelite Study Bible`,
        files: [file],
      };
      if (navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast({ title: t.read.verseImageShared });
      } else if (navigator.share) {
        await navigator.share({ title: verseRef, text: `${verseRef}\n\n${verseLink}\n\n— Israelite Study Bible` });
      } else {
        await handleDownload();
      }
    } catch (e: any) {
      if (e.name !== "AbortError") {
        await handleDownload();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-serif" data-testid="title-share-verse-image">{t.read.shareVerseImage}</DialogTitle>
        </DialogHeader>

        <div className="relative w-full aspect-[4/3] bg-muted rounded-lg overflow-hidden mb-3">
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain"
            data-testid="canvas-verse-preview"
          />
          {!previewReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>

        <Tabs defaultValue="presets" className="w-full">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="presets" className="text-xs gap-1" data-testid="tab-presets">
              <Image className="w-3.5 h-3.5" />
              {t.read.presetBackgrounds}
            </TabsTrigger>
            <TabsTrigger value="ai" className="text-xs gap-1" data-testid="tab-ai-generate">
              <Sparkles className="w-3.5 h-3.5" />
              {t.read.aiGenerate}
            </TabsTrigger>
            <TabsTrigger value="upload" className="text-xs gap-1" data-testid="tab-upload">
              <Upload className="w-3.5 h-3.5" />
              {t.read.uploadImage}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="presets" className="mt-3">
            <div className="grid grid-cols-3 gap-2">
              {PRESET_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => handleSelectPreset(bg.src)}
                  data-testid={`preset-bg-${bg.id}`}
                  className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                    selectedBg === bg.src && !customBgUrl
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-transparent hover:border-muted-foreground/40"
                  }`}
                >
                  <img
                    src={bg.src}
                    alt={t.read[bg.labelKey]}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-0.5 text-center truncate">
                    {t.read[bg.labelKey]}
                  </span>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ai" className="mt-3">
            <div className="space-y-2">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={t.read.aiPromptHint}
                data-testid="input-ai-prompt"
                className="w-full min-h-[60px] rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Button
                onClick={handleAiGenerate}
                disabled={!aiPrompt.trim() || isGenerating}
                className="w-full gap-2"
                data-testid="button-ai-generate"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.read.generating}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {t.read.generateImage}
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="upload" className="mt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              data-testid="input-upload-image"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-upload-trigger"
              className="w-full flex flex-col items-center justify-center gap-2 py-8 rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors"
            >
              <Upload className="w-8 h-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{t.read.tapToUpload}</span>
            </button>
          </TabsContent>
        </Tabs>

        <div className="flex gap-2 mt-2">
          <Button
            variant="outline"
            onClick={handleDownload}
            disabled={!previewReady}
            className="flex-1 gap-2"
            data-testid="button-download-verse-image"
          >
            <Download className="w-4 h-4" />
            {t.read.downloadImage}
          </Button>
          <Button
            onClick={handleShare}
            disabled={!previewReady}
            className="flex-1 gap-2"
            data-testid="button-share-verse-image"
          >
            <Share2 className="w-4 h-4" />
            {t.read.shareImage}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
