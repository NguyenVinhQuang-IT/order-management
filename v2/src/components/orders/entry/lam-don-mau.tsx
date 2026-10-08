import { ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LamDonMauFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase />
      ) : (
        <ListEntry label="Danh sách mã BP" value={code} onChange={onCode} placeholder="Nhập mã BP" uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
