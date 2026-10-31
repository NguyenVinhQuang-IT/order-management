"use client";

import { CodeAddFields } from "@/components/orders/entry/code-add-fields";
import { NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

const PD_CODE_EXAMPLE = "PD260903257";

export function LuuMacroFields({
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
        <TextEntry label="Mã PD" value={code} onChange={onCode} placeholder={PD_CODE_EXAMPLE} uppercase disabled />
      ) : (
        <CodeAddFields
          listLabel="Danh sách PD"
          listValue={code}
          onListChange={onCode}
          placeholder={PD_CODE_EXAMPLE}
          scanPlaceholder={PD_CODE_EXAMPLE}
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
