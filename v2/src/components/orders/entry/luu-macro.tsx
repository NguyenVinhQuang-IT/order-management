import { ListEntry, NoteEntry, PD_CODES_PLACEHOLDER, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function LuuMacroFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Mã PD" value={code} onChange={onCode} placeholder="PD260903257" uppercase disabled />
      ) : (
        <ListEntry label="Danh sách PD" value={code} onChange={onCode} placeholder={PD_CODES_PLACEHOLDER} uppercase />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
