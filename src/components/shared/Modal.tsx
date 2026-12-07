import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import blackLogo from "@/assets/black-logo.png";

export const MODAL_TITLE_ID = "auth-modal-title";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="currentColor" />
      <path
        d="M12 34 34 12"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M20 37 37 20"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// New Modal API (for split-rules)
interface NewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

// Old Modal API (for backwards compatibility)
interface OldModalProps {
  open: boolean;
  onClose: () => void;
  size?: "xs" | "sm" | "lg";
  placement?: "center" | "drawer";
  hideClose?: boolean;
  transparent?: boolean;

  className?: string;
  children: ReactNode;
}

type ModalProps = NewModalProps | (OldModalProps & { onOpenChange?: never });

export function Modal(props: ModalProps) {
  // Detect which API is being used
  const isNewApi =
    "onOpenChange" in props && typeof props.onOpenChange === "function";

  if (isNewApi) {
    const { open, onOpenChange, title, description, children } =
      props as NewModalProps;
    return (
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[94vh] w-[calc(100%-2rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 overflow-y-auto scrollbar-hide rounded-2xl bg-white p-7 shadow-xl outline-none transition-all data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Dialog.Title className="text-center text-lg font-semibold text-slate-900">
              {title}
            </Dialog.Title>
            {description && (
              <Dialog.Description className="mb-6 mt-1.5 text-center text-xs text-slate-500">
                {description}
              </Dialog.Description>
            )}
            {children}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  // Old API implementation
  const {
    open,
    onClose,
    size = "sm",
    placement = "center",
    hideClose,
    transparent,
    className,
    children,
  } = props as OldModalProps;

  const handleClose = () => onClose();

  const sizeClass =
    size === "sm"
      ? "max-w-[540px]"
      : size === "lg"
        ? "max-w-[800px]"
        : "max-w-[467px]";
  const placementClass =
    placement === "drawer"
      ? "fixed inset-y-0 right-0 m-0 h-dvh max-h-dvh rounded-none open:slide-in-from-right-2"
      : "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-3xl open:zoom-in-95";

  if (!open) return null;

  return (
    <Dialog.Root open={true} onOpenChange={() => {}}>
      <Dialog.Portal>
        <div
          className={cn(
            "fixed inset-0 z-40 backdrop-blur-xs",
            transparent ? "bg-transparent" : "bg-slate-900/50",
          )}
          onClick={handleClose}
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={MODAL_TITLE_ID}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 overflow-y-auto scrollbar-hide border-0 bg-white p-0 text-slate-900 shadow-2xl",

            "open:animate-in open:fade-in-0 open:duration-200 motion-reduce:animate-none",
            placementClass,
            sizeClass,
            className,
          )}
        >
          {children}

          {!hideClose && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className={cn(
                "absolute right-5 top-5 grid size-9 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2  focus-visible:outline-brand",
              )}
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ModalHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 pb-5 pt-8 text-center">
      <img src={blackLogo} alt="PaySplit" className="size-11" />
      <h2
        id={MODAL_TITLE_ID}
        className="mt-3 text-2xl font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 text-[13px] text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

interface ModalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
  loading?: boolean;
}

export function ModalButton({
  variant = "primary",
  loading,
  disabled,
  className,
  children,
  ...props
}: ModalButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        "h-14 w-full rounded-xl text-[15px]  font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary"
          ? "bg-primary text-primary-foreground hover:bg-brand-hover"
          : "border border-border bg-background text-foreground hover:bg-muted",
        className,
      )}
      {...props}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}
