import { ListEntry, NoteEntry, SecondsEntry, SHOE_PLACEHOLDER, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

export function UploadHinhGiayFields({ mode, code, note, seconds, onCode, onNote, onSeconds }: EntryPanelProps) {
  return (
    <>
      {mode === "edit" ? (
        <TextEntry label="Hình thể giày" value={code} onChange={onCode} placeholder="Nhập hình thể giày" disabled />
      ) : (
        <ListEntry
          label="Hình thể giày"
          value={code}
          onChange={onCode}
          placeholder={SHOE_PLACEHOLDER}
          hint="Mỗi dòng một hình thể."
        />
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </>
  );
}
