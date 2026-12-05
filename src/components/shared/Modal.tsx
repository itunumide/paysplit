import { useEffect, useRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import blackLogo from "@/assets/black-logo.png";

export const MODAL_TITLE_ID = "auth-modal-title";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="currentColor" />
      <path d="M12 34 34 12" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M20 37 37 20" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  size?: "xs" | "sm" | "lg";
  placement?: "center" | "drawer";
  hideClose?: boolean;
  className?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  size = "sm",
  placement = "center",
  hideClose,
  className,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const sizeClass =
    size === "sm" ? "max-w-[540px]" : size === "lg" ? "max-w-[800px]" : "max-w-[467px]";
  const placementClass =
    placement === "drawer"
      ? "fixed inset-y-0 right-0 m-0 h-dvh max-h-dvh rounded-none open:slide-in-from-right-2"
      : "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-3xl open:zoom-in-95";

  return (
    <dialog
      ref={ref}
      aria-labelledby={MODAL_TITLE_ID}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "overflow-y-auto border-0 bg-background p-0 text-foreground shadow-2xl",
        "backdrop:bg-black/20 backdrop:backdrop-blur-xs",
        "open:animate-in open:fade-in-0 open:duration-200 motion-reduce:animate-none",
        placementClass,
        sizeClass,
        className
      )}
    >
      {open && children}
      {open && !hideClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X size={20} aria-hidden="true" />
        </button>
      )}
    </dialog>
  );
}

export function ModalHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col items-center px-6 pb-5 pt-8 text-center">
      <img src={blackLogo} alt="PaySplit" className="size-11" />
      <h2 id={MODAL_TITLE_ID} className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-[13px] text-muted-foreground">{subtitle}</p>}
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
        "h-14 w-full rounded-xl text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary"
          ? "bg-primary text-primary-foreground hover:bg-brand-hover"
          : "border border-border bg-background text-foreground hover:bg-muted",
        className
      )}
      {...props}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}
