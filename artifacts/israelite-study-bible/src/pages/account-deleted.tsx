import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export default function AccountDeletedPage() {
  const { language } = useLanguage();
  const es = language === "es";
  const pending = new URLSearchParams(window.location.search).get("cleanup") === "pending";
  return (
    <section className="mx-auto max-w-xl space-y-4 p-6 py-12" role="status">
      <h1 className="font-serif text-3xl font-bold">{es ? "Cuenta de la aplicación eliminada" : "App account deleted"}</h1>
      <p>{es ? "Has cerrado sesión. Tu cuenta y tus datos personales se han eliminado de la aplicación y se han revocado tus sesiones."
        : "You are signed out. Your app account and personal records have been removed, and your sessions have been revoked."}</p>
      {pending && <p className="rounded-lg border bg-muted p-4 text-sm">
        {es ? "Tus archivos ya no están disponibles en la aplicación. Su eliminación del almacenamiento está en cola y se reintentará si es necesario."
          : "Your media is no longer accessible through the app. File removal is queued and will be retried if storage is temporarily unavailable."}
      </p>}
      <p className="text-sm text-muted-foreground">{es ? "También se eliminará tu identidad de inicio de sesión de ISB. No se eliminan las cuentas independientes de proveedores sociales ni sus copias de seguridad."
        : "Your ISB sign-in identity will also be removed. Independent social-provider accounts and provider-managed backups are not deleted."}</p>
      <Button asChild variant="outline"><Link href="/">{es ? "Leer sin iniciar sesión" : "Read without signing in"}</Link></Button>
    </section>
  );
}
