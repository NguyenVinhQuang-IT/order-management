"use client";

import { CodeAddFields } from "@/components/orders/entry/code-add-fields";
import { NoteEntry, SecondsEntry, SO_CODES_PLACEHOLDER, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function NhanDonLayoutFields({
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
        <TextEntry label="Mã SO" value={code} onChange={onCode} placeholder="SO26101700364" uppercase disabled />
      ) : (
        <CodeAddFields
          listLabel="Nhập mã SO"
          listValue={code}
          onListChange={onCode}
          placeholder={SO_CODES_PLACEHOLDER}
          scanPlaceholder="SO26101700364"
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
