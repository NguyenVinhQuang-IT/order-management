import { ListEntry, NoteEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LuuMacroFields({ code, note, onCode, onNote }: EntryPanelProps) {
  return (
    <>
      <ListEntry label="Danh sách PD" value={code} onChange={onCode} placeholder="Nhập PD" uppercase />
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
