import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import paysplitLogo from "@/assets/paysplit-logo.png";

interface ErrorScreenProps {
  code: string;
  title: string;
  message: string;
  /** Render inside the app shell (light, no full-screen takeover) */
  compact?: boolean;
  showRetry?: boolean;
  /** Technical details: only pass these in development */
  details?: string;
}

// Plain anchors (not router links) so this also works outside the router, e.g. in the app-level boundary.
function home(): { href: string; label: string } {
  const { token, role } = useAuthStore.getState();
  if (!token) return { href: "/", label: "Back to home" };
  return role === "admin" ? { href: "/admin", label: "Go to admin" } : { href: "/app", label: "Go to dashboard" };
}

export function ErrorScreen({ code, title, message, compact, showRetry, details }: ErrorScreenProps) {
  const target = home();

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · PaySplit`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  const primary =
    "inline-flex h-12 items-center justify-center rounded-xl bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
  const secondary = compact
    ? "inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    : "inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <main
      className={cn(
        "relative isolate flex flex-col items-center justify-center overflow-hidden px-6 text-center font-arimo",
        compact ? "min-h-[70vh] text-slate-900" : "min-h-screen bg-[#010101] text-white"
      )}
    >
      {!compact && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 50% at 50% 0%, rgba(46,166,247,0.18) 0%, transparent 70%), radial-gradient(70% 55% at 0% 100%, rgba(18,70,110,0.5) 0%, transparent 75%)",
            }}
          />
          <a
            href={target.href}
            className="absolute left-6 top-6 flex items-center gap-2.5 rounded-md text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:left-12 sm:top-8"
          >
            <img src={paysplitLogo} alt="Paysplit" className="h-7 w-auto" />
          
          </a>
        </>
      )}

      <p
        aria-hidden="true"
        className={cn(
          "bg-gradient-to-b bg-clip-text text-[96px] font-bold leading-none tracking-tight text-transparent sm:text-[140px]",
          compact ? "from-brand to-sky-100" : "from-white to-white/10"
        )}
      >
        {code}
      </p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <p className={cn("mt-3 max-w-md text-[15px]", compact ? "text-slate-500" : "text-white/70")}>{message}</p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a href={target.href} className={primary}>
          {target.label}
        </a>
        <button type="button" onClick={() => window.history.back()} className={secondary}>
          Go back
        </button>
        {showRetry && (
          <button type="button" onClick={() => window.location.reload()} className={secondary}>
            Try again
          </button>
        )}
      </div>

      {details && (
        <details className="mt-8 w-full max-w-2xl text-left">
          <summary className={cn("cursor-pointer text-xs", compact ? "text-slate-500" : "text-white/60")}>
            Technical details (development only)
          </summary>
          <pre
            className={cn(
              "mt-2 max-h-64 overflow-auto rounded-xl p-4 text-xs",
              compact ? "bg-slate-100 text-slate-700" : "bg-white/5 text-white/80"
            )}
          >
            {details}
          </pre>
        </details>
      )}
    </main>
  );
}