"use client";

import { Package2 } from "lucide-react";

/** Skeleton shimmer block for loading states. */
export function Skeleton({ className = "" }) {
  return (
    <div className={`skeleton rounded-lg ${className}`} aria-hidden="true" />
  );
}

/** Full-page centered loading spinner. */
export function LoadingSpinner({ message = "Loading…" }) {
  // Cuts the center out of the gradient so only a 4px ring is visible
  const ringMask =
    "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 4px))";

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-6 py-24"
    >
      <div className="relative h-20 w-20">
        {/* Soft pulse behind the ring */}
        <span className="absolute inset-0 rounded-full bg-brand-500/15 [animation-duration:2s] animate-ping motion-reduce:animate-none" />

        {/* Static track */}
        <span className="absolute inset-0 rounded-full border-4 border-brand-100" />

        {/* Spinning arc that fades out behind its leading edge */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full text-brand-600 [animation-duration:1.2s] animate-spin motion-reduce:animate-none"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0%, currentColor 100%)",
            WebkitMask: ringMask,
            mask: ringMask,
          }}
        />

        {/* Brand mark in the center */}
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-3xl font-black tracking-tight text-brand-600 animate-pulse motion-reduce:animate-none"
        >
          S
        </span>
      </div>

      <span className="text-sm font-medium text-ink-500">{message}</span>
    </div>
  );
}

export default LoadingSpinner;

export function Alert({ type = "error", children }) {
  const styles = {
    error: "bg-rose-50 border-rose-200 text-rose-800",
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
    info: "bg-brand-50 border-brand-200 text-brand-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
  };
  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3 text-sm ${styles[type] ?? styles.info}`}
    >
      {children}
    </div>
  );
}

/** Empty state with optional action. */
export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3">
      <div className="text-4xl">
        <Package2 size={40} />
      </div>
      <h3 className="font-semibold text-ink-800 text-lg">{title}</h3>
      {description && (
        <p className="text-ink-500 text-sm max-w-sm">{description}</p>
      )}
      {action}
    </div>
  );
}
