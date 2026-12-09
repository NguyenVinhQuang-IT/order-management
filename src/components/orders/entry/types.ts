export type EntryMode = "create" | "edit";

export type EntryPanelProps = {
  mode: EntryMode;
  code: string;
  note: string;
  seconds: string;
  onCode: (value: string) => void;
  onNote: (value: string) => void;
  onSeconds: (value: string) => void;
  addMethod?: "manual" | "scan";
  onAddMethodChange?: (method: "manual" | "scan") => void;
  processId?: string;
  onOrderAdded?: () => void;
};
