import { useState, useRef, useCallback } from "react";
import { Camera, Barcode, Link2, Loader2, CheckCircle2, XCircle, AlertTriangle, RotateCcw, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";

type Verdict = "clean" | "unclean" | "uncertain";

interface AnalysisResult {
  verdict: Verdict;
  item: string;
  explanation: string;
  scriptures: string[];
  ingredients?: string[];
  warnings?: string[];
}

function VerdictDisplay({ result }: { result: AnalysisResult }) {
  const { t } = useLanguage();
  const { sn } = useSacredNames();
  const verdictConfig = {
    clean: { icon: CheckCircle2, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800", label: t.cleanCheck.clean },
    unclean: { icon: XCircle, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800", label: t.cleanCheck.unclean },
    uncertain: { icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800", label: t.cleanCheck.uncertain },
  };

  const config = verdictConfig[result.verdict];
  const Icon = config.icon;

  return (
    <div className="space-y-4" data-testid="verdict-display">
      <div className={cn("rounded-xl border p-4", config.bg)}>
        <div className="flex items-center gap-3 mb-2">
          <Icon className={cn("h-8 w-8", config.color)} />
          <div>
            <p className={cn("font-serif text-xl font-bold", config.color)} data-testid="text-verdict">{config.label}</p>
            <p className="text-sm font-medium text-foreground" data-testid="text-item-name">{sn(result.item)}</p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
        <p className="text-sm text-foreground/80 leading-relaxed" data-testid="text-explanation">{sn(result.explanation)}</p>

        {result.ingredients && result.ingredients.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{t.cleanCheck.keyIngredients}</p>
            <div className="flex flex-wrap gap-1.5">
              {result.ingredients.map((ing, i) => (
                <span key={i} className="text-xs bg-muted/50 rounded-full px-2.5 py-1 text-foreground/70">{sn(ing)}</span>
              ))}
            </div>
          </div>
        )}

        {result.warnings && result.warnings.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">{t.cleanCheck.warnings}</p>
            <ul className="space-y-1">
              {result.warnings.map((w, i) => (
                <li key={i} className="text-xs text-foreground/70 flex items-start gap-1.5">
                  <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                  {sn(w)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.scriptures.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{t.cleanCheck.scriptureReferences}</p>
            <div className="flex flex-wrap gap-1.5">
              {result.scriptures.map((s, i) => (
                <span key={i} className="text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CleanCheckPage() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [mode, setMode] = useState<"photo" | "barcode" | "link" | "search" | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const [barcodeValue, setBarcodeValue] = useState("");
  const [searchName, setSearchName] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<any>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  const analyzeWithAI = useCallback(async (payload: { type: string; data: string }) => {
    setIsAnalyzing(true);
    setResult(null);
    try {
      const res = await fetch("/api/clean-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, language }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || t.cleanCheck.failedAnalyze);
      }
      const data = await res.json();
      setResult(data);
    } catch (error: any) {
      toast({ title: error.message || t.cleanCheck.failedAnalyze, variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  }, [toast, t, language]);

  const handlePhotoCapture = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setCapturedImage(base64);
      setMode("photo");
      analyzeWithAI({ type: "image", data: base64 });
    };
    reader.readAsDataURL(file);
  }, [analyzeWithAI]);

  const handleBarcodeSubmit = useCallback(() => {
    if (!barcodeValue.trim()) return;
    analyzeWithAI({ type: "barcode", data: barcodeValue.trim() });
  }, [barcodeValue, analyzeWithAI]);

  const handleLinkSubmit = useCallback(() => {
    if (!linkUrl.trim()) return;
    analyzeWithAI({ type: "link", data: linkUrl.trim() });
  }, [linkUrl, analyzeWithAI]);

  const handleSearchSubmit = useCallback(() => {
    if (!searchName.trim()) return;
    analyzeWithAI({ type: "search", data: searchName.trim() });
  }, [searchName, analyzeWithAI]);

  const startBarcodeScanner = useCallback(async () => {
    setIsScanning(true);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scannerId = "barcode-scanner-region";
      
      if (!document.getElementById(scannerId)) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const html5QrCode = new Html5Qrcode(scannerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (decodedText) => {
          setBarcodeValue(decodedText);
          html5QrCode.stop().catch(() => {});
          setIsScanning(false);
          scannerRef.current = null;
          analyzeWithAI({ type: "barcode", data: decodedText });
        },
        () => {}
      );
    } catch (err: any) {
      setIsScanning(false);
      toast({ title: t.cleanCheck.cameraError, variant: "destructive" });
    }
  }, [analyzeWithAI, toast, t]);

  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setCapturedImage(null);
    setMode(null);
    setLinkUrl("");
    setBarcodeValue("");
    setSearchName("");
    stopScanner();
  }, [stopScanner]);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-page-title">{t.cleanCheck.title}</h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          {t.cleanCheck.subtitle}
        </p>
      </div>

      {!mode && !result && (
        <div className="grid grid-cols-1 gap-3" data-testid="mode-selector">
          <button
            data-testid="button-mode-photo"
            className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent transition-colors text-left"
            onClick={() => {
              setMode("photo");
              fileInputRef.current?.click();
            }}
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Camera className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{t.cleanCheck.takePhoto}</p>
              <p className="text-xs text-muted-foreground">{t.cleanCheck.takePhotoDesc}</p>
            </div>
          </button>

          <button
            data-testid="button-mode-barcode"
            className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent transition-colors text-left"
            onClick={() => setMode("barcode")}
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Barcode className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{t.cleanCheck.scanBarcode}</p>
              <p className="text-xs text-muted-foreground">{t.cleanCheck.scanBarcodeDesc}</p>
            </div>
          </button>

          <button
            data-testid="button-mode-link"
            className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent transition-colors text-left"
            onClick={() => setMode("link")}
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Link2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{t.cleanCheck.pasteLink}</p>
              <p className="text-xs text-muted-foreground">{t.cleanCheck.pasteLinkDesc}</p>
            </div>
          </button>

          <button
            data-testid="button-mode-search"
            className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:bg-accent transition-colors text-left"
            onClick={() => setMode("search")}
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{t.cleanCheck.searchByName}</p>
              <p className="text-xs text-muted-foreground">{t.cleanCheck.searchByNameDesc}</p>
            </div>
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handlePhotoCapture}
        data-testid="input-photo-capture"
      />

      {mode === "photo" && !capturedImage && !isAnalyzing && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-6 text-center space-y-3">
          <Camera className="h-10 w-10 text-muted-foreground/40 mx-auto" />
          <p className="text-sm text-muted-foreground">{t.cleanCheck.tapToPhoto}</p>
          <Button data-testid="button-take-photo" onClick={() => fileInputRef.current?.click()} className="gap-2">
            <Camera className="h-4 w-4" />
            {t.cleanCheck.openCamera}
          </Button>
        </div>
      )}

      {mode === "photo" && capturedImage && (
        <div className="rounded-xl overflow-hidden border border-border">
          <img src={capturedImage} alt={t.cleanCheck.capturedItem} className="w-full max-h-64 object-contain bg-muted/20" data-testid="img-captured" />
        </div>
      )}

      {mode === "barcode" && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
          <div ref={videoContainerRef}>
            <div id="barcode-scanner-region" className={cn("rounded-lg overflow-hidden", !isScanning && "hidden")} />
          </div>

          {!isScanning && (
            <Button data-testid="button-start-scan" onClick={startBarcodeScanner} className="w-full gap-2">
              <Camera className="h-4 w-4" />
              {t.cleanCheck.scanWithCamera}
            </Button>
          )}

          {isScanning && (
            <Button data-testid="button-stop-scan" variant="outline" onClick={stopScanner} className="w-full gap-2">
              <X className="h-4 w-4" />
              {t.cleanCheck.stopScanning}
            </Button>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">{t.cleanCheck.orEnterManually}</span></div>
          </div>

          <div className="flex gap-2">
            <Input
              ref={barcodeInputRef}
              data-testid="input-barcode"
              value={barcodeValue}
              onChange={(e) => setBarcodeValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleBarcodeSubmit(); }}
              placeholder={t.cleanCheck.enterBarcode}
              className="bg-background"
            />
            <Button
              data-testid="button-submit-barcode"
              onClick={handleBarcodeSubmit}
              disabled={!barcodeValue.trim() || isAnalyzing}
            >
              {t.cleanCheck.checkButton}
            </Button>
          </div>
        </div>
      )}

      {mode === "link" && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
          <p className="text-sm text-muted-foreground">{t.cleanCheck.pasteProductLink}</p>
          <div className="flex gap-2">
            <Input
              data-testid="input-link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleLinkSubmit(); }}
              placeholder={t.cleanCheck.pasteProductUrl}
              className="bg-background"
            />
            <Button
              data-testid="button-submit-link"
              onClick={handleLinkSubmit}
              disabled={!linkUrl.trim() || isAnalyzing}
            >
              {t.cleanCheck.checkButton}
            </Button>
          </div>
        </div>
      )}

      {mode === "search" && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
          <p className="text-sm text-muted-foreground">{t.cleanCheck.typeFoodName}</p>
          <div className="flex gap-2">
            <Input
              data-testid="input-search-name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearchSubmit(); }}
              placeholder={t.cleanCheck.searchPlaceholder}
              className="bg-background"
              autoFocus
            />
            <Button
              data-testid="button-submit-search"
              onClick={handleSearchSubmit}
              disabled={!searchName.trim() || isAnalyzing}
            >
              {t.cleanCheck.checkButton}
            </Button>
          </div>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex flex-col items-center justify-center py-8 gap-3" data-testid="analyzing-spinner">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium">{t.cleanCheck.analyzing}</p>
        </div>
      )}

      {result && <VerdictDisplay result={result} />}

      {(mode || result) && (
        <Button
          data-testid="button-reset"
          variant="outline"
          onClick={reset}
          className="w-full gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          {t.cleanCheck.checkAnother}
        </Button>
      )}
      <EditModeToggle />
    </div>
  );
}
