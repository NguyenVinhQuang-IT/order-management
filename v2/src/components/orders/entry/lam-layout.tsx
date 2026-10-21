import { ListEntry, NoteEntry, SecondsEntry, SO_CODES_PLACEHOLDER, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LamLayoutFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã SO" value={code} onChange={onCode} placeholder="SO26101700364" uppercase disabled />
      ) : (
        <ListEntry label="Nhập mã SO" value={code} onChange={onCode} placeholder={SO_CODES_PLACEHOLDER} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
