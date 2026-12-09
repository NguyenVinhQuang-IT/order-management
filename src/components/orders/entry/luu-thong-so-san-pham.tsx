import { NoteEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LuuThongSoSanPhamFields({ mode, code, note, onCode, onNote }: EntryPanelProps) {
  return (
    <>
      <TextEntry
        label="Số lượng"
        value={code}
        onChange={onCode}
        placeholder="Nhập số lượng thông số"
        digits
        disabled={mode === "edit"}
      />
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
