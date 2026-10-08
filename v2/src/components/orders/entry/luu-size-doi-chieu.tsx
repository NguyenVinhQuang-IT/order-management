import { NoteEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LuuSizeDoiChieuFields({ code, note, onCode, onNote }: EntryPanelProps) {
  return (
    <>
      <TextEntry label="Tên thương hiệu" value={code} onChange={onCode} placeholder="Nhập tên thương hiệu" />
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
