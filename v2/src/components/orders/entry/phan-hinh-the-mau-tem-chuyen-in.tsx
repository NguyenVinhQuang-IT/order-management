"use client";

import { CodeAddFields } from "@/components/orders/entry/code-add-fields";
import { CO_CODES_PLACEHOLDER, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function PhanHinhTheMauTemChuyenInFields({
  mode,
  code,
  note,
  seconds,
  onCode,
  onNote,
  onSeconds,
  addMethod,
  onAddMethodChange,
  processId,
  onOrderAdded,
}: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase disabled />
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
    </>
  );
}
