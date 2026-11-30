import { Link } from "wouter";
import { Download, WifiOff } from "lucide-react";
import { useOfflineLibrary } from "@/hooks/use-offline-library";
import { useLanguage } from "@/lib/i18n";

const NO_ASSETS: string[] = [];

export function OfflineStatus() {
  const { online, status } = useOfflineLibrary(NO_ASSETS);
  const { language } = useLanguage();
  const es = language === "es";
  if (status.state === "unsupported") return null;
  if (online && status.state === "installed") return null;

  const downloading = status.state === "downloading";
  return (
    <aside className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b bg-muted/60 px-4 py-2 text-xs" aria-live="polite">
      <span className="flex items-center gap-2">
        {online ? <Download className="h-4 w-4 shrink-0" /> : <WifiOff className="h-4 w-4 shrink-0" />}
        {!online
          ? (es ? "Sin conexión. Solo está disponible el contenido descargado. La IA y las funciones en línea requieren internet."
            : "Offline. Downloaded content is available. AI and online features need internet.")
          : downloading
            ? (es ? "Descargando la biblioteca. Mantén la aplicación abierta." : "Downloading the library. Keep the app open.")
            : (es ? "Prepara esta aplicación para usarla sin internet." : "Prepare this app to use without internet.")}
      </span>
      <Link href="/offline-library" className="font-semibold underline underline-offset-2 whitespace-nowrap">
        {es ? "Biblioteca sin conexión" : "Offline Library"}
      </Link>
    </aside>
  );
}
