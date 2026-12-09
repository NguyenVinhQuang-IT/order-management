"use client";

import { BaseDialog } from "@/components/base-dialog";
import { Button } from "@/components/ui/button";
import type { EntryPreviewDialogProps } from "@/types/entry-preview-dialog";

function sourceRows(before: string, accepted: string[]) {
  let cursor = 0;
  return before.split("\n").map((text, index) => {
    const next = accepted[cursor];
    const kept = next != null && text.trim().toUpperCase() === next.toUpperCase();
    if (kept) cursor += 1;
    return { number: index + 1, text, kept };
  });
}

export function EntryPreviewDialog({
  onClose,
  onConfirm,
  before,
  after,
}: EntryPreviewDialogProps) {
  const accepted = after.split("\n").map((line) => line.trim()).filter((line) => line !== "");
  const source = sourceRows(before, accepted);
  const rejected = source.filter((row) => !row.kept).length;

  return (
    <div onMouseDown={(event) => event.stopPropagation()}>
      <BaseDialog title="Xem trước dữ liệu" onClose={onClose} panelClassName="max-w-3xl">
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-sm">
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground">Đã nhập</span>
              <span className="text-muted-foreground/40">→</span>
              <span className="font-medium">Sau khi loại dòng sai</span>
            </div>
            {rejected > 0 ? <span className="text-xs text-red-600">-{rejected}</span> : null}
          </div>
          <div className="grid max-h-[60vh] grid-cols-2 items-start divide-x divide-border/40 overflow-auto">
            <table className="w-full border-collapse font-mono text-[13px] leading-relaxed">
              <tbody>
                {source.map((row) => (
                  <tr key={row.number} className={row.kept ? undefined : "bg-red-500/10"}>
                    <td className="w-10 select-none px-2 text-right align-top text-muted-foreground/50">
                      {row.number}
                    </td>
                    <td className={row.kept ? "whitespace-pre px-3 align-top" : "whitespace-pre px-3 align-top text-red-900"}>
                      {row.text || "\u00A0"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="w-full border-collapse font-mono text-[13px] leading-relaxed">
              <tbody>
                {accepted.map((code, index) => (
                  <tr key={`${code}-${index}`}>
                    <td className="w-10 select-none px-2 text-right align-top text-muted-foreground/50">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre px-3 align-top">{code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" onClick={onConfirm}>
            Xác nhận
          </Button>
        </div>
      </BaseDialog>
    </div>
  );
}
