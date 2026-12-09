"use client";

import { cn } from "@/lib/utils";
import type { OverlayProps } from "@/types/overlay";

export function Overlay({ label, onClose, children, panelClassName }: OverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/60 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn("my-auto w-full max-w-lg min-h-0 rounded-2xl border border-border bg-popover p-5 shadow-2xl", panelClassName)}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
