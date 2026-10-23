"use client";

import { Overlay } from "@/components/overlay";
import type { BaseDialogProps } from "@/types/base-dialog";

export function BaseDialog({ title, onClose, children, panelClassName }: BaseDialogProps) {
  return (
    <Overlay label={title} onClose={onClose} panelClassName={panelClassName}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </Overlay>
  );
}
