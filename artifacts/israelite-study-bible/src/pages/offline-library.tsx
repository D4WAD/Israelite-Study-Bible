import { AlertTriangle, CheckCircle2, Database, Download, HardDrive, RefreshCw, Trash2, Wifi, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOfflineLibrary } from "@/hooks/use-offline-library";
import ancientHebrewImg from "@assets/image_1772038823962.jpeg";
import paleoHebrewImg from "@assets/image_1772038855398.jpeg";
import modernHebrewImg from "@assets/image_1772038873149.jpeg";
import fullChartImg from "@assets/image_1772038924515.jpeg";
import esAlphabetImg from "@assets/image_1772367910349.jpeg";
import esNationsImg from "@assets/image_1772367923259.jpeg";
import esBeastImg from "@assets/image_1772367946694.jpeg";

const STATIC_ASSETS = [
  "/manifest.json", "/icon.svg", "/icon-192.png", "/icon-512.png",
  "/lashawan-qadash", "/laws", "/feasts", "/kings", "/prophets", "/maps",
  "/yahawashi", "/disciples", "/paul", "/david", "/history",
  "/history/yahawashi-revelation-1.png",
  "/verse-backgrounds/ancient-scroll.png", "/verse-backgrounds/burning-bush.png",
  "/verse-backgrounds/desert-wilderness.png", "/verse-backgrounds/jerusalem-temple.png",
  "/verse-backgrounds/lion-of-judah.png", "/verse-backgrounds/red-sea.png",
  ancientHebrewImg, paleoHebrewImg, modernHebrewImg, fullChartImg,
  esAlphabetImg, esNationsImg, esBeastImg,
];

function formatBytes(value?: number) {
  if (value == null) return "Unavailable";
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / 1024 / 1024).toFixed(1)} MB`;
  return `${(value / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export default function OfflineLibraryPage() {
  const { status, online, storage, persistent, plan, start, cancel, remove } = useOfflineLibrary(STATIC_ASSETS);
  const isDownloading = status.state === "downloading";
  const isInstalled = status.state === "installed" || status.state === "installed-with-errors";
  const progress = status.total ? Math.min(100, status.completed / status.total * 100) : 0;

  const removeAll = () => {
    if (window.confirm("Remove the downloaded Offline Library from this device?")) void remove();
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 md:p-10 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Database className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold">Offline Library</h1>
            <p className="text-sm text-muted-foreground">Download your Bible and study references to read without internet.</p>
          </div>
        </div>
      </header>

      <section className="rounded-xl border bg-card p-4 space-y-2">
        <h2 className="font-semibold">Set up offline access on this device</h2>
        <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-1">
          <li>While connected to Wi-Fi, tap <strong>Download library</strong> below and keep the app open until it says <strong>Installed</strong>.</li>
          <li>Add the app to your home screen using your browser&apos;s Install app or Add to Home Screen option, if you haven&apos;t already.</li>
          <li>Open the app from your home screen to read downloaded chapters and references, even in airplane mode.</li>
        </ol>
        <p className="text-xs text-muted-foreground">
          Installing the app icon alone does not download the full library. Download once on each device.
          {persistent ? " Your browser has protected these downloads from automatic storage cleanup."
            : " Your browser may remove downloads if device storage runs low. Clearing website data also removes them."}
        </p>
      </section>

      <section className="rounded-xl border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            {online ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-amber-600" />}
            {online ? "Online" : "Offline"}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <HardDrive className="w-4 h-4" />
            Used {formatBytes(storage.usage)} of {formatBytes(storage.quota)}
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-3">
          <div className="flex items-center gap-2">
            {isInstalled ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> :
              status.state === "error" ? <AlertTriangle className="w-4 h-4 text-destructive" /> :
              <Download className="w-4 h-4 text-primary" />}
            <span className="text-sm font-semibold capitalize">
              {status.state === "installed" ? "Installed — ready for offline reading"
                : status.state === "installed-with-errors" ? "Download incomplete — some content unavailable"
                : status.state.replaceAll("-", " ")}
            </span>
          </div>
          {(isDownloading || status.state === "partial") && (
            <div className="mt-3 space-y-1.5">
              <Progress value={progress} />
              <p className="text-xs text-muted-foreground">
                {status.completed.toLocaleString()} / {status.total.toLocaleString()} requests
                {status.failed ? ` · ${status.failed.toLocaleString()} unavailable` : ""}
              </p>
            </div>
          )}
          {status.state === "installed-with-errors" && (
            <p className="text-xs text-muted-foreground mt-2">
              {status.failed.toLocaleString()} parts could not be downloaded. Retry missing content before going offline.
            </p>
          )}
          {status.error && <p className="text-xs text-destructive mt-2">{status.error}</p>}
        </div>
        {plan && (
          <p className="text-xs text-muted-foreground">
            Package plan: {plan.requestCount.toLocaleString()} bounded server pack requests plus static assets,
            unpacking about {plan.itemCount.toLocaleString()} exact offline responses. It includes {plan.scope.books} books,
            {plan.scope.strongsEntries.toLocaleString()} Strong&apos;s entries, {plan.scope.dictionaryEntries.toLocaleString()} dictionary entries,
            and {plan.scope.crudensEntries.toLocaleString()} Cruden&apos;s entries.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          {isDownloading ? (
            <Button variant="outline" onClick={() => void cancel()} className="gap-2"><X className="w-4 h-4" />Cancel</Button>
          ) : (
            <Button disabled={!online || status.state === "unsupported"} onClick={() => void start()} className="gap-2">
              {isInstalled || status.state === "partial" ? <RefreshCw className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {status.state === "installed-with-errors" ? "Retry missing content"
                : isInstalled ? "Update / re-download" : status.state === "partial" ? "Resume download" : "Download library"}
            </Button>
          )}
          {status.state !== "not-installed" && status.state !== "unsupported" && (
            <Button variant="destructive" disabled={isDownloading} onClick={removeAll} className="gap-2">
              <Trash2 className="w-4 h-4" />Remove all
            </Button>
          )}
        </div>
        {!online && !isInstalled && <p className="text-xs text-amber-700 dark:text-amber-400">Connect to the internet to start or resume the package.</p>}
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <h2 className="font-semibold">Included</h2>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
            <li>Full book metadata and all locally materialized ISB, KJV, and Lexicon chapters across OT, Apocrypha, and NT</li>
            <li>Default Yahawah and standard Yahuah variants for these local editions (not arbitrary custom-name permutations)</li>
            <li>Strong's/interlinear chapter maps for OT and NT in ISB, KJV, and Lexicon modes</li>
            <li>Every enumerable public Strong's entry, verse list, and usage summary</li>
            <li>Every enumerable Bible Dictionary and Cruden's entry</li>
            <li>Public history and study-page overrides plus bundled Laws, Feasts, study pages, app shell, and Lashawan charts</li>
          </ul>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <h2 className="font-semibold">Intentionally excluded</h2>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
            <li>AI, Bible AI, generated summaries, translation, translator, and TTS endpoints</li>
            <li>Community/media, notifications, mutations, and authenticated or personal account data</li>
            <li>Provider-only modern and Spanish translations; they remain online/on-demand rather than risking a massive installer</li>
            <li>Custom sacred-name permutations and non-enumerable search results</li>
          </ul>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        This can be a large download and may take time. Keep the app open. The manager uses three concurrent bounded pack requests,
        unpacks each response directly into Cache Storage, and resumes by skipping completed packs.
      </p>
    </div>
  );
}
