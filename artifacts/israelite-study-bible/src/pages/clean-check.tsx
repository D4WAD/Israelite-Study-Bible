import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useRef, useCallback } from "react";
import { Camera, Barcode, Link2, Loader2, CheckCircle2, XCircle, AlertTriangle, RotateCcw, X, Search, ChevronDown, ChevronUp, Wheat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import { ScriptureLink } from "@/components/scripture-link";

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
                <ScriptureLink key={i} reference={s} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type PassoverItem = {
  name: string;
  nameEs: string;
  status: "remove" | "allowed" | "check";
  note: string;
  noteEs: string;
};

const PASSOVER_ITEMS: PassoverItem[] = [
  { name: "Bread (leavened)", nameEs: "Pan (con levadura)", status: "remove", note: "All leavened bread must be removed — Exodus 12:15", noteEs: "Todo pan con levadura debe ser eliminado — Éxodo 12:15" },
  { name: "Flour tortillas", nameEs: "Tortillas de harina", status: "remove", note: "Contains leavening agents — remove from home", noteEs: "Contiene agentes leudantes — eliminar del hogar" },
  { name: "Cake / Pastries", nameEs: "Pastel / Repostería", status: "remove", note: "Made with yeast or baking powder — Exodus 13:7", noteEs: "Hechos con levadura o polvo de hornear — Éxodo 13:7" },
  { name: "Cookies / Crackers", nameEs: "Galletas", status: "remove", note: "Most contain leavening — check ingredients", noteEs: "La mayoría contienen levadura — revisar ingredientes" },
  { name: "Beer / Malt beverages", nameEs: "Cerveza / Bebidas de malta", status: "remove", note: "Brewed with yeast — fermented grain", noteEs: "Elaborada con levadura — grano fermentado" },
  { name: "Cereal (most brands)", nameEs: "Cereal (mayoría de marcas)", status: "remove", note: "Often contains malt or leavening", noteEs: "A menudo contiene malta o leudantes" },
  { name: "Pizza / Pizza dough", nameEs: "Pizza / Masa de pizza", status: "remove", note: "Dough is leavened — Exodus 12:19", noteEs: "La masa es leudada — Éxodo 12:19" },
  { name: "Pancakes / Waffles", nameEs: "Panqueques / Waffles", status: "remove", note: "Made with baking powder or yeast", noteEs: "Hechos con polvo de hornear o levadura" },
  { name: "Pasta (some types)", nameEs: "Pasta (algunos tipos)", status: "check", note: "Check ingredients — some contain yeast or egg-based leavening", noteEs: "Revisar ingredientes — algunos contienen levadura" },
  { name: "Baking soda / Baking powder", nameEs: "Bicarbonato / Polvo de hornear", status: "remove", note: "Leavening agents — remove from home during the feast", noteEs: "Agentes leudantes — eliminar del hogar durante la fiesta" },
  { name: "Yeast packets", nameEs: "Paquetes de levadura", status: "remove", note: "Seor/leaven itself — must be removed — Exodus 12:15", noteEs: "La levadura misma — debe ser eliminada — Éxodo 12:15" },
  { name: "Sourdough starter", nameEs: "Masa madre", status: "remove", note: "Active leaven culture — discard before Passover", noteEs: "Cultivo de levadura activo — descartar antes de Pascua" },
  { name: "Breadcrumbs / Croutons", nameEs: "Pan rallado / Crutones", status: "remove", note: "Made from leavened bread", noteEs: "Hechos de pan con levadura" },
  { name: "Soy sauce (some brands)", nameEs: "Salsa de soja (algunas marcas)", status: "check", note: "Some contain wheat ferment — check label", noteEs: "Algunos contienen fermento de trigo — revisar etiqueta" },
  { name: "Vinegar (malt vinegar)", nameEs: "Vinagre (de malta)", status: "check", note: "Malt vinegar is grain-based ferment — apple cider vinegar is fine", noteEs: "El vinagre de malta es fermento de grano — el de manzana está bien" },
  { name: "Unleavened bread / Matzah", nameEs: "Pan sin levadura / Matzá", status: "allowed", note: "Commanded to eat — Exodus 12:18, Leviticus 23:6", noteEs: "Mandado a comer — Éxodo 12:18, Levítico 23:6" },
  { name: "Corn tortillas", nameEs: "Tortillas de maíz", status: "allowed", note: "No leavening — made from corn masa only", noteEs: "Sin levadura — hechas solo de masa de maíz" },
  { name: "Fresh fruits & vegetables", nameEs: "Frutas y verduras frescas", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpias y permitidas" },
  { name: "Meat (clean animals)", nameEs: "Carne (animales limpios)", status: "allowed", note: "Beef, lamb, chicken, turkey, clean fish — Leviticus 11", noteEs: "Res, cordero, pollo, pavo, pescado limpio — Levítico 11" },
  { name: "Rice", nameEs: "Arroz", status: "allowed", note: "Not a leavened grain product — permissible", noteEs: "No es un producto de grano leudado — permitido" },
  { name: "Eggs", nameEs: "Huevos", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpios y permitidos" },
  { name: "Nuts & Seeds", nameEs: "Nueces y semillas", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpias y permitidas" },
  { name: "Butter / Olive oil", nameEs: "Mantequilla / Aceite de oliva", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpios y permitidos" },
  { name: "Honey", nameEs: "Miel", status: "allowed", note: "Natural sweetener — no leaven", noteEs: "Endulzante natural — sin levadura" },
  { name: "Herbs & Bitter herbs", nameEs: "Hierbas y hierbas amargas", status: "allowed", note: "Commanded with Passover meal — Exodus 12:8", noteEs: "Mandadas con la cena de Pascua — Éxodo 12:8" },
  { name: "Wine / Grape juice", nameEs: "Vino / Jugo de uva", status: "allowed", note: "Fruit of the vine — not grain-based ferment", noteEs: "Fruto de la vid — no es fermento de grano" },
];

function PassoverChecklist() {
  const { t, language } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<"all" | "remove" | "allowed" | "check">("all");

  const filtered = PASSOVER_ITEMS.filter(item => filter === "all" || item.status === filter);

  const statusConfig = {
    remove: { icon: XCircle, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30", label: language === "es" ? "Eliminar" : "Remove" },
    allowed: { icon: CheckCircle2, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30", label: language === "es" ? "Permitido" : "Allowed" },
    check: { icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30", label: language === "es" ? "Verificar" : "Check Label" },
  };

  return (
    <div className="border border-amber-200 dark:border-amber-800 rounded-xl overflow-hidden" data-testid="passover-checklist">
      <button
        className="w-full flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors text-left"
        onClick={() => setExpanded(!expanded)}
        data-testid="button-passover-toggle"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center shrink-0">
            <Wheat className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-serif font-bold text-sm text-foreground" data-testid="text-passover-title">
              {language === "es" ? "Lista de Verificación de Pascua" : "Passover Checklist"}
            </p>
            <p className="text-xs text-muted-foreground">
              {language === "es" ? "Leudado y chametz — qué eliminar y qué es permitido" : "Leaven & chametz — what to remove and what is allowed"}
            </p>
          </div>
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-3">
          <div className="bg-card border border-border/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {language === "es"
                ? "\"Siete días comeréis panes sin levadura; y así el primer día haréis que no haya levadura en vuestras casas; porque cualquiera que comiere leudado desde el primer día hasta el séptimo, será cortado de Yasharahla.\" — Éxodo 12:15"
                : "\"Seven days shall ye eat unleavened bread; even the first day ye shall put away leaven out of your houses: for whosoever eateth leavened bread from the first day until the seventh day, that soul shall be cut off from Yasharahla.\" — Exodus 12:15"}
            </p>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {(["all", "remove", "allowed", "check"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-full border transition-colors font-medium",
                  filter === f
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-muted-foreground hover:bg-accent"
                )}
                data-testid={`button-filter-${f}`}
              >
                {f === "all" ? (language === "es" ? "Todos" : "All") :
                 f === "remove" ? (language === "es" ? "Eliminar" : "Remove") :
                 f === "allowed" ? (language === "es" ? "Permitido" : "Allowed") :
                 (language === "es" ? "Verificar" : "Check")}
                {f !== "all" && ` (${PASSOVER_ITEMS.filter(i => i.status === f).length})`}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filtered.map((item, idx) => {
              const cfg = statusConfig[item.status];
              const Icon = cfg.icon;
              return (
                <div
                  key={idx}
                  className={cn("flex items-start gap-3 p-3 rounded-lg border border-border/30", cfg.bg)}
                  data-testid={`passover-item-${idx}`}
                >
                  <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", cfg.color)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-foreground">{language === "es" ? item.nameEs : item.name}</p>
                      <span className={cn("text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded", cfg.color)}>{cfg.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{language === "es" ? item.noteEs : item.note}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-border/50">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold">{language === "es" ? "Escrituras clave:" : "Key scriptures:"}</span>{" "}
              <ScriptureLink reference="Exodus 12:15-20" />{", "}
              <ScriptureLink reference="Exodus 13:7" />{", "}
              <ScriptureLink reference="Leviticus 23:6" />{", "}
              <ScriptureLink reference="Deuteronomy 16:3-4" />
            </p>
          </div>
        </div>
      )}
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
  const [passoverMode, setPassoverMode] = useState(false);

  const analyzeWithAI = useCallback(async (payload: { type: string; data: string }) => {
    setIsAnalyzing(true);
    setResult(null);
    try {
      const res = await fetch("/api/clean-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, language, passoverMode }),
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
  }, [toast, t, language, passoverMode]);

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

      <PassoverChecklist />

      <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-card" data-testid="passover-mode-toggle">
        <div className="flex items-center gap-3">
          <Wheat className={cn("h-5 w-5 shrink-0", passoverMode ? "text-amber-500" : "text-muted-foreground")} />
          <div>
            <p className="text-sm font-medium text-foreground">
              {language === "es" ? "Modo Pascua" : "Passover Mode"}
            </p>
            <p className="text-xs text-muted-foreground">
              {language === "es" ? "También verificar levadura y chametz" : "Also check for leaven & chametz"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setPassoverMode(!passoverMode)}
          className={cn(
            "relative w-11 h-6 rounded-full transition-colors shrink-0",
            passoverMode ? "bg-amber-500" : "bg-muted"
          )}
          data-testid="button-passover-mode"
        >
          <span className={cn(
            "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform",
            passoverMode && "translate-x-5"
          )} />
        </button>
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
