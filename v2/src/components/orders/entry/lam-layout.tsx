import { ListEntry, NoteEntry, SecondsEntry, SO_CODES_PLACEHOLDER, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LamLayoutFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase />
      ) : (
        <ListEntry label="Nhập mã SO" value={code} onChange={onCode} placeholder={SO_CODES_PLACEHOLDER} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
