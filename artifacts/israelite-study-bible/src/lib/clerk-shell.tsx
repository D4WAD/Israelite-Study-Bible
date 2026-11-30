import { useEffect, useRef, type ReactNode } from "react";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "./i18n";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
    termsPageUrl: `${basePath}/terms`,
    privacyPageUrl: `${basePath}/privacy`,
  },
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorForeground: "hsl(var(--foreground))",
    colorMutedForeground: "hsl(var(--muted-foreground))",
    colorDanger: "hsl(var(--destructive))",
    colorBackground: "hsl(var(--card))",
    colorInput: "hsl(var(--background))",
    colorInputForeground: "hsl(var(--foreground))",
    colorNeutral: "hsl(var(--foreground))",
    fontFamily: "'DM Sans', sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox:
      "bg-card border border-border rounded-2xl w-[440px] max-w-full overflow-hidden shadow-[0_18px_50px_-20px_rgb(36_28_24/0.35)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-2xl text-foreground tracking-tight",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButtonText: "text-foreground font-medium",
    formFieldLabel: "text-foreground font-medium",
    footerActionLink: "text-primary font-semibold hover:underline",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground uppercase tracking-[0.14em] text-[11px]",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-foreground",
    alertText: "text-foreground",
    logoBox: "h-14 justify-center",
    logoImage: "h-14 w-14 rounded-xl",
    socialButtonsBlockButton: "border border-border bg-background hover:bg-secondary",
    formButtonPrimary: "bg-primary text-primary-foreground hover:opacity-90 shadow-none",
    formFieldInput: "bg-background border-input text-foreground",
    footerAction: "justify-center",
    dividerLine: "bg-border",
    alert: "border border-destructive/40 bg-destructive/10",
    otpCodeFieldInput: "border-input text-foreground",
    formFieldRow: "gap-3",
    main: "gap-5",
  },
};

const localizations = {
  en: {
    signIn: { start: { title: "Return to your study", subtitle: "Sign in to sync notes, highlights and progress" } },
    signUp: { start: { title: "Begin your study account", subtitle: "Save notes, plans and highlights across devices" } },
  },
  es: {
    locale: "es-ES",
    signIn: { start: { title: "Vuelve a tu estudio", subtitle: "Inicia sesión para sincronizar notas, resaltados y progreso" } },
    signUp: { start: { title: "Crea tu cuenta de estudio", subtitle: "Guarda notas, planes y resaltados en todos tus dispositivos" } },
    formFieldLabel__emailAddress: "Correo electrónico",
    formFieldLabel__password: "Contraseña",
    formButtonPrimary: "Continuar",
    dividerText: "o",
    socialButtonsBlockButton: "Continuar con {{provider|titleize}}",
  },
};

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

export function ClerkBoundary({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      signInFallbackRedirectUrl={`${basePath}/study-progress`}
      signUpFallbackRedirectUrl={`${basePath}/study-progress`}
      afterSignOutUrl={basePath || "/"}
      localization={localizations[language === "es" ? "es" : "en"]}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ClerkQueryClientCacheInvalidator />
      {children}
    </ClerkProvider>
  );
}

export function ClerkAuthPage({ signUp }: { signUp?: boolean }) {
  const { language } = useLanguage();
  const es = language === "es";
  return (
    <div className="relative min-h-[100dvh] bg-background flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% 0%, hsl(var(--primary) / 0.16), transparent 70%), radial-gradient(ellipse 50% 40% at 50% 100%, hsl(var(--secondary)), transparent 70%)",
        }}
      />
      <a
        href={`${basePath}/`}
        className="relative mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        {es ? "Volver a la lectura" : "Back to reading"}
      </a>
      <div className="relative w-full flex justify-center">
        {signUp ? (
          <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
        ) : (
          <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
        )}
      </div>
      <p className="relative mt-6 text-xs text-muted-foreground text-center max-w-[440px]">
        {es ? "Al continuar aceptas los " : "By continuing you agree to the "}
        <a className="underline hover:text-foreground" href={`${basePath}/terms`}>{es ? "Términos" : "Terms"}</a>
        {es ? " y la " : " and "}
        <a className="underline hover:text-foreground" href={`${basePath}/privacy`}>{es ? "Política de privacidad" : "Privacy Policy"}</a>.
      </p>
    </div>
  );
}
