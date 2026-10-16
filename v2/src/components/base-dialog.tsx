"use client";

import { Overlay } from "@/components/overlay";
import type { BaseDialogProps } from "@/types/base-dialog";

export function BaseDialog({ title, onClose, children }: BaseDialogProps) {
  return (
    <Overlay label={title} onClose={onClose}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </Overlay>
  );
}
