"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastState {
  message: string;
  variant?: ToastVariant;
}

interface ToastBannerProps {
  toast: ToastState | null;
  onDismiss?: () => void;
}

const variantClasses: Record<ToastVariant, string> = {
  success:
    "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-800 dark:border-zinc-200",
  error:
    "bg-red-600 text-white border-red-700",
  info:
    "bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 border-zinc-700 dark:border-zinc-300",
};

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const variant = toast.variant ?? "success";
  const Icon =
    variant === "error"
      ? AlertCircle
      : variant === "info"
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 ${variantClasses[variant]}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className="w-4 h-4 shrink-0" />
        <span className="truncate">{toast.message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg opacity-75 hover:opacity-100 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
