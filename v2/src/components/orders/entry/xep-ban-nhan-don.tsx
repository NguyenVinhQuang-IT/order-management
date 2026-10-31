"use client";

import { CodeAddFields } from "@/components/orders/entry/code-add-fields";
import { cn } from "@/lib/utils";
import { CO_CODES_PLACEHOLDER, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function XepBanNhanDonFields({
  mode,
  code,
  note,
  seconds,
  onCode,
  onNote,
  onSeconds,
  className,
  addMethod,
  onAddMethodChange,
  processId,
  onOrderAdded,
}: EntryPanelProps & { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase disabled={true} />
      ) : (
        <CodeAddFields
          listLabel="Danh sách mã đơn"
          listValue={code}
          onListChange={onCode}
          placeholder={CO_CODES_PLACEHOLDER}
          scanPlaceholder="CO26090405992"
          processId={processId ?? ""}
          note={note}
          onNote={onNote}
          onAdded={onOrderAdded}
          addMethod={addMethod}
          onAddMethodChange={onAddMethodChange}
        />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </div>
  );
}
