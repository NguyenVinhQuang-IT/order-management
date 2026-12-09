"use client";

import { CodeAddFields } from "@/components/orders/entry/code-add-fields";
import { NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

const BP_CODE_EXAMPLE = "BP2610190007-1";

export function LamDonMauFields({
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
        <TextEntry label="Mã BP" value={code} onChange={onCode} placeholder={BP_CODE_EXAMPLE} uppercase disabled />
      ) : (
        <CodeAddFields
          listLabel="Danh sách mã BP"
          listValue={code}
          onListChange={onCode}
          placeholder={BP_CODE_EXAMPLE}
          scanPlaceholder={BP_CODE_EXAMPLE}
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
