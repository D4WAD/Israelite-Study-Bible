import { useEffect, useState } from "react";
import { AlertCircle, BookOpen, Check, ChevronRight, Crown, ExternalLink, LoaderCircle, RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNativeBilling } from "@/hooks/use-native-billing";
import { useLanguage } from "@/lib/i18n";

export default function PremiumPage() {
  const billing = useNativeBilling();
  const { language } = useLanguage();
  const es = language === "es";
  const [activeAction, setActiveAction] = useState<"purchase" | "restore" | "manage" | null>(null);
  useEffect(() => {
    if (!billing.busy) setActiveAction(null);
  }, [billing.busy]);
  const errorMessage = billing.error instanceof Error
    ? billing.error.message
    : billing.error
      ? (es ? "No se pudo completar la solicitud. Inténtalo de nuevo." : "The request could not be completed. Please try again.")
      : null;

  const copy = {
    eyebrow: es ? "ISRAELITE STUDY BIBLE" : "ISRAELITE STUDY BIBLE",
    title: es ? "Profundiza en el estudio." : "Go deeper in study.",
    intro: es
      ? "Una membresía anual para apoyar tu estudio y desbloquear el acceso Premium."
      : "An annual membership to support your study and unlock Premium access.",
    annual: es ? "Membresía anual" : "Annual membership",
    cadence: es ? "Se renueva automáticamente cada año" : "Automatically renews each year",
    benefitsTitle: es ? "Un año de acceso Premium" : "A year of Premium access",
    benefitOne: es ? "Herramientas y recursos de estudio Premium" : "Premium study tools and resources",
    benefitTwo: es ? "Una experiencia de estudio conectada a tu cuenta" : "A study experience connected to your account",
    benefitThree: es ? "Tu apoyo ayuda a sostener este proyecto" : "Your support helps sustain this project",
    billingLine: es
      ? "El pago se procesa a través de Apple. La suscripción se renueva automáticamente cada año hasta que la canceles."
      : "Payment is processed by Apple. Your subscription automatically renews each year until canceled.",
    cancelLine: es
      ? "Administra o cancela en cualquier momento desde la configuración de tu cuenta de Apple."
      : "Manage or cancel at any time in your Apple account settings.",
    purchase: es ? "Continuar con Apple" : "Continue with Apple",
    restore: es ? "Restaurar compras" : "Restore purchases",
    manage: es ? "Administrar suscripción en Apple" : "Manage subscription with Apple",
    signIn: es ? "Iniciar sesión" : "Sign in",
    signInPrompt: es
      ? "Inicia sesión para vincular una compra a tu cuenta y restaurar compras existentes."
      : "Sign in to link a purchase to your account and restore existing purchases.",
    webTitle: es ? "Compras disponibles en iOS" : "Purchases are available on iOS",
    webMessage: es
      ? "La compra y restauración de la membresía anual solo están disponibles dentro de la app para iOS. No se ofrece pago web."
      : "Annual membership purchases and restores are only available in the iOS app. Web checkout is not offered.",
    unavailable: es ? "La oferta anual no está disponible ahora." : "The annual offer is unavailable right now.",
    retry: es ? "Volver a intentar" : "Try again",
    loadingOffer: es ? "Consultando la oferta de Apple…" : "Checking Apple’s offer…",
    loadingAccount: es ? "Cargando tu cuenta…" : "Loading your account…",
    access: es ? "Acceso Premium activo" : "Premium access active",
    accessNote: es
      ? "Tu cuenta tiene acceso Premium. Esto no confirma que haya una suscripción de pago activa."
      : "Your account has Premium access. This does not confirm that a paid subscription is currently active.",
    verified: es
      ? "Compra o restauración verificada. El acceso de tu cuenta se ha actualizado."
      : "Purchase or restore verified. Your account access has been refreshed.",
    processingPurchase: es ? "Procesando compra…" : "Processing purchase…",
    processingRestore: es ? "Buscando compras…" : "Looking for purchases…",
    processingManage: es ? "Abriendo Apple…" : "Opening Apple…",
    privacy: es ? "Privacidad" : "Privacy",
    terms: es ? "Términos" : "Terms",
    offlineNote: es
      ? "Las compras requieren conexión para verificarse. El acceso sin conexión puede ser limitado y no se garantiza."
      : "Purchases require a connection to verify. Offline access may be limited and is not guaranteed.",
    secure: es ? "Compra segura con Apple" : "Secure purchase with Apple",
    unavailableTitle: es ? "No disponible en este dispositivo" : "Not available on this device",
  };

  if (billing.isLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl p-4 sm:p-7 md:p-10" data-testid="premium-loading">
        <div className="animate-pulse space-y-5">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-12 max-w-md rounded bg-muted" />
          <div className="h-56 rounded-2xl bg-muted" />
          <div className="h-24 rounded-xl bg-muted" />
        </div>
        <span className="sr-only">{copy.loadingAccount}</span>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-7 sm:py-9 md:px-10" data-testid="premium-page">
      <header className="mb-7 sm:mb-9">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </div>
        <h1 className="max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">{copy.intro}</p>
      </header>

      {billing.isPremium && (
        <section
          className="mb-6 flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5"
          data-testid="premium-access-active"
          aria-live="polite"
        >
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold">{copy.access}</h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">{copy.accessNote}</p>
          </div>
        </section>
      )}
      {billing.verificationUnavailable && (
        <p role="alert" data-testid="premium-verification-unavailable" className="mb-6 rounded-xl border border-border p-4 text-sm">
          {es
            ? "No podemos verificar tu acceso Premium en este momento. No vuelvas a comprar; intenta Restaurar compras o vuelve más tarde."
            : "We cannot verify your Premium access right now. Do not purchase again; try Restore purchases or return later."}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm" data-testid="premium-offer">
          <div className="absolute right-0 top-0 h-48 w-48 translate-x-1/3 -translate-y-1/3 rounded-full border border-primary/10" aria-hidden="true" />
          <div className="absolute right-5 top-5 hidden h-20 w-20 items-center justify-center rounded-full border border-primary/20 text-primary/70 sm:flex" aria-hidden="true">
            <Crown className="h-8 w-8" strokeWidth={1.2} />
          </div>
          <div className="relative p-5 sm:p-7 md:p-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.secure}
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{copy.annual}</p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h2 className="font-serif text-3xl font-semibold sm:text-4xl" data-testid="premium-product-title">
                {billing.productTitle || copy.benefitsTitle}
              </h2>
              <span className="text-sm text-muted-foreground">{copy.cadence}</span>
            </div>

            <div className="my-6 border-y border-border/80 py-5">
              {billing.price ? (
                <p className="font-serif text-4xl font-semibold tracking-tight" data-testid="premium-price">
                  {billing.price}<span className="ml-2 font-sans text-sm font-normal text-muted-foreground">/ {es ? "año" : "year"}</span>
                </p>
              ) : billing.offeringLoading ? (
                <div className="space-y-2" data-testid="premium-offering-loading" aria-live="polite">
                  <div className="h-9 w-36 animate-pulse rounded bg-muted" />
                  <p className="text-xs text-muted-foreground">{copy.loadingOffer}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="premium-price-unavailable">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.unavailable}</span>
                </div>
              )}
            </div>

            <ul className="mb-7 space-y-3">
              {[copy.benefitOne, copy.benefitTwo, copy.benefitThree].map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm leading-5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <p className="mb-5 text-xs leading-5 text-muted-foreground" data-testid="premium-renewal-disclosure">
              {copy.billingLine} {copy.cancelLine}
            </p>

            {!billing.native ? (
              <div className="rounded-xl border border-border bg-muted/40 p-4" data-testid="premium-web-unavailable">
                <div className="flex gap-3">
                  <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold">{copy.webTitle}</h3>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">{copy.webMessage}</p>
                  </div>
                </div>
              </div>
            ) : !billing.user ? (
              <div className="space-y-3" data-testid="premium-signed-out">
                <p className="text-sm leading-5 text-muted-foreground">{copy.signInPrompt}</p>
                <Button className="w-full gap-2 sm:w-auto" onClick={billing.signIn} data-testid="premium-sign-in">
                  {copy.signIn}<ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {billing.offeringError && (
                  <div className="flex flex-col gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between" data-testid="premium-offering-error" role="alert">
                    <p className="text-sm text-destructive">{billing.offeringError || copy.unavailable}</p>
                    <Button variant="outline" size="sm" onClick={billing.retryOffering} disabled={billing.busy} className="shrink-0 gap-2" data-testid="premium-retry-offering">
                      {copy.retry}<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                )}
                <Button
                  className="w-full gap-2 sm:w-auto sm:min-w-56"
                  onClick={() => { setActiveAction("purchase"); billing.purchase(); }}
                  disabled={!billing.canPurchase || billing.busy}
                  data-testid="premium-purchase"
                >
                  {billing.busy && activeAction === "purchase" ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  {billing.busy && activeAction === "purchase" ? copy.processingPurchase : billing.isPremium ? copy.access : copy.purchase}
                  {!billing.isPremium && !(billing.busy && activeAction === "purchase") && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
                {!billing.canPurchase && !billing.isPremium && !billing.verificationUnavailable && !billing.offeringLoading && !billing.offeringError && (
                  <p className="text-xs text-muted-foreground" data-testid="premium-offer-unavailable">{copy.unavailable}</p>
                )}
              </div>
            )}
          </div>
        </section>

        <aside className="flex flex-col gap-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" data-testid="premium-purchases">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-semibold">{es ? "¿Ya compraste?" : "Already purchased?"}</h2>
                <p className="text-xs text-muted-foreground">{es ? "Recupera el acceso en este dispositivo." : "Recover access on this device."}</p>
              </div>
            </div>
            {billing.native && billing.user ? (
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => { setActiveAction("restore"); billing.restore(); }}
                  disabled={billing.busy}
                  data-testid="premium-restore"
                >
                  {billing.busy && activeAction === "restore" ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RotateCcw className="h-4 w-4" aria-hidden="true" />}
                  {billing.busy && activeAction === "restore" ? copy.processingRestore : copy.restore}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-2"
                  onClick={() => { setActiveAction("manage"); billing.manage(); }}
                  disabled={billing.busy}
                  data-testid="premium-manage"
                >
                  {billing.busy && activeAction === "manage" ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ExternalLink className="h-4 w-4" aria-hidden="true" />}
                  {billing.busy && activeAction === "manage" ? copy.processingManage : copy.manage}
                </Button>
              </div>
            ) : (
              <p className="text-sm leading-5 text-muted-foreground">
                {billing.native ? copy.signInPrompt : copy.webMessage}
              </p>
            )}
            <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">{copy.offlineNote}</p>
          </section>

          <section className="rounded-2xl border border-border/80 bg-muted/30 p-5 sm:p-6">
            <div className="mb-2 flex items-center gap-2 text-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <h2 className="text-sm font-semibold">{es ? "Confirmación de compra" : "Purchase confirmation"}</h2>
            </div>
            <p className="text-sm leading-5 text-muted-foreground">
              {es
                ? "El acceso se actualiza solo después de que el servidor verifique la compra o restauración con Apple."
                : "Access updates only after the server verifies the purchase or restore with Apple."}
            </p>
          </section>
        </aside>
      </div>

      {billing.busy && (
        <div className="sr-only" role="status" aria-live="polite" data-testid="premium-processing">
          {activeAction === "restore" ? copy.processingRestore : activeAction === "manage" ? copy.processingManage : copy.processingPurchase}
        </div>
      )}
      {errorMessage && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm" role="alert" data-testid="premium-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          <p className="text-destructive">{errorMessage}</p>
        </div>
      )}
      {billing.success && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm" role="status" aria-live="polite" data-testid="premium-verified-success">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>{copy.verified}</p>
        </div>
      )}

      <footer className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>{es ? "Términos transparentes, pagos procesados por Apple." : "Clear terms, payments processed by Apple."}</p>
        <nav className="flex items-center gap-4" aria-label={es ? "Enlaces legales" : "Legal links"}>
          <a href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline" data-testid="premium-privacy">{copy.privacy}</a>
          <a href="/terms" className="underline-offset-4 hover:text-foreground hover:underline" data-testid="premium-terms">{copy.terms}</a>
        </nav>
      </footer>
    </main>
  );
}
