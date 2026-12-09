"use client";

import { BaseDialog } from "@/components/base-dialog";
import { Button } from "@/components/ui/button";
import type { ConfirmDialogProps } from "@/types/confirm-dialog";
import { useState } from "react";

export function ConfirmDialog({
  title,
  description,
  onClose,
  onConfirm,
  confirmLabel = "Xóa",
  pendingLabel = "Đang xóa",
}: ConfirmDialogProps) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <BaseDialog title={title} onClose={onClose}>
      <p className="text-sm text-muted-foreground">{description}</p>
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Hủy
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setPending(true);
            setError("");
            void Promise.resolve(onConfirm()).catch((reason: unknown) => {
              setError(reason instanceof Error ? reason.message : "Có lỗi xảy ra");
              setPending(false);
            });
          }}
        >
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </div>
    </BaseDialog>
  );
}
