import { ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LuuSizeDoiChieuFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Tên thương hiệu" value={code} onChange={onCode} placeholder="Nhập tên thương hiệu" disabled />
      ) : (
        <ListEntry label="Danh sách tên thương hiệu" value={code} onChange={onCode} placeholder="Nhập tên thương hiệu" />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
