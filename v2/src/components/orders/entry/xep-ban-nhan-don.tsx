import { CO_CODES_PLACEHOLDER, ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function XepBanNhanDonFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase disabled={true} />
      ) : (
        <ListEntry label="Danh sách mã đơn" value={code} onChange={onCode} placeholder={CO_CODES_PLACEHOLDER} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
