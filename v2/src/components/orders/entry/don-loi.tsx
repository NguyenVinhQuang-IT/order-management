import { ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function DonLoiFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã đơn lỗi" value={code} onChange={onCode} placeholder="Nhập mã đơn" uppercase disabled />
      ) : (
        <ListEntry label="Danh sách mã đơn lỗi" value={code} onChange={onCode} placeholder="Nhập mã đơn lỗi" uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
