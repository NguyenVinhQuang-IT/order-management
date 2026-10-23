"use client";

import { cn } from "@/lib/utils";
import type { OverlayProps } from "@/types/overlay";

export function Overlay({ label, onClose, children, panelClassName }: OverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn("w-full max-w-lg rounded-2xl border border-border bg-popover p-5 shadow-2xl", panelClassName)}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
