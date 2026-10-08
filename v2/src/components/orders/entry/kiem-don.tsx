import { ListEntry, NoteEntry, PD_CODES_PLACEHOLDER, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function KiemDonFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã PD" value={code} onChange={onCode} placeholder="PD001" uppercase />
      ) : (
        <ListEntry label="Danh sách mã PD" value={code} onChange={onCode} placeholder={PD_CODES_PLACEHOLDER} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
