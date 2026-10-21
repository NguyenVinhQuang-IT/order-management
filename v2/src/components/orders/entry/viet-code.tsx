import { CO_CODES_PLACEHOLDER, ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function VietCodeFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã code" value={code} onChange={onCode} placeholder="print('hello world')" uppercase disabled />
      ) : (
        <ListEntry label="Danh sách code" value={code} onChange={onCode} placeholder={"Nhập code"} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
