import { useState, useRef, useCallback } from "react";
import { Camera, Barcode, Link2, Loader2, CheckCircle2, XCircle, AlertTriangle, RotateCcw, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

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
  const verdictConfig = {
    clean: { icon: CheckCircle2, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800", label: "Clean" },
    unclean: { icon: XCircle, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800", label: "Unclean" },
    uncertain: { icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800", label: "Uncertain" },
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
            <p className="text-sm font-medium text-foreground" data-testid="text-item-name">{result.item}</p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
        <p className="text-sm text-foreground/80 leading-relaxed" data-testid="text-explanation">{result.explanation}</p>

        {result.ingredients && result.ingredients.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Key Ingredients</p>
            <div className="flex flex-wrap gap-1.5">
              {result.ingredients.map((ing, i) => (
                <span key={i} className="text-xs bg-muted/50 rounded-full px-2.5 py-1 text-foreground/70">{ing}</span>
              ))}
            </div>
          </div>
        )}

        {result.warnings && result.warnings.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">Warnings</p>
            <ul className="space-y-1">
              {result.warnings.map((w, i) => (
                <li key={i} className="text-xs text-foreground/70 flex items-start gap-1.5">
                  <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.scriptures.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Scripture References</p>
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
  const { toast } = useToast();
  const [mode, setMode] = useState<"photo" | "barcode" | "link" | null>(null);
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
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Analysis failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (error: any) {
      toast({ title: error.message || "Failed to analyze item", variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  }, [toast]);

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
      toast({ title: "Could not access camera for scanning", variant: "destructive" });
    }
  }, [analyzeWithAI, toast]);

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
        <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-page-title">Clean or Unclean?</h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          Check if food or products are clean according to the Law of Moses (Leviticus 11, Deuteronomy 14)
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
              <p className="font-medium text-foreground text-sm">Take a Photo</p>
              <p className="text-xs text-muted-foreground">Snap a picture of the item or its ingredients</p>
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
              <p className="font-medium text-foreground text-sm">Scan Barcode</p>
              <p className="text-xs text-muted-foreground">Scan or enter a product barcode</p>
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
              <p className="font-medium text-foreground text-sm">Paste a Link</p>
              <p className="text-xs text-muted-foreground">Paste a product URL to check it</p>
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
              <p className="font-medium text-foreground text-sm">Search by Name</p>
              <p className="text-xs text-muted-foreground">Type a food or product name to check it</p>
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
          <p className="text-sm text-muted-foreground">Tap below to take a photo or choose from gallery</p>
          <Button data-testid="button-take-photo" onClick={() => fileInputRef.current?.click()} className="gap-2">
            <Camera className="h-4 w-4" />
            Open Camera
          </Button>
        </div>
      )}

      {mode === "photo" && capturedImage && (
        <div className="rounded-xl overflow-hidden border border-border">
          <img src={capturedImage} alt="Captured item" className="w-full max-h-64 object-contain bg-muted/20" data-testid="img-captured" />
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
              Scan with Camera
            </Button>
          )}

          {isScanning && (
            <Button data-testid="button-stop-scan" variant="outline" onClick={stopScanner} className="w-full gap-2">
              <X className="h-4 w-4" />
              Stop Scanning
            </Button>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">or enter manually</span></div>
          </div>

          <div className="flex gap-2">
            <Input
              ref={barcodeInputRef}
              data-testid="input-barcode"
              value={barcodeValue}
              onChange={(e) => setBarcodeValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleBarcodeSubmit(); }}
              placeholder="Enter barcode number..."
              className="bg-background"
            />
            <Button
              data-testid="button-submit-barcode"
              onClick={handleBarcodeSubmit}
              disabled={!barcodeValue.trim() || isAnalyzing}
            >
              Check
            </Button>
          </div>
        </div>
      )}

      {mode === "link" && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
          <p className="text-sm text-muted-foreground">Paste a link to a food product page</p>
          <div className="flex gap-2">
            <Input
              data-testid="input-link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleLinkSubmit(); }}
              placeholder="https://example.com/product..."
              className="bg-background"
            />
            <Button
              data-testid="button-submit-link"
              onClick={handleLinkSubmit}
              disabled={!linkUrl.trim() || isAnalyzing}
            >
              Check
            </Button>
          </div>
        </div>
      )}

      {mode === "search" && !result && (
        <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
          <p className="text-sm text-muted-foreground">Type the name of a food or product</p>
          <div className="flex gap-2">
            <Input
              data-testid="input-search-name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearchSubmit(); }}
              placeholder="e.g. shrimp, beef jerky, gummy bears..."
              className="bg-background"
              autoFocus
            />
            <Button
              data-testid="button-submit-search"
              onClick={handleSearchSubmit}
              disabled={!searchName.trim() || isAnalyzing}
            >
              Check
            </Button>
          </div>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex flex-col items-center justify-center py-8 gap-3" data-testid="analyzing-spinner">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium">Analyzing according to Torah law...</p>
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
          Check Another Item
        </Button>
      )}
    </div>
  );
}
