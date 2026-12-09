export type CodeAddFieldsProps = {
  listLabel: string;
  listValue: string;
  onListChange: (value: string) => void;
  placeholder: string;
  scanPlaceholder: string;
  processId: string;
  note: string;
  onNote: (value: string) => void;
  onAdded?: () => void;
  addMethod?: "manual" | "scan";
  onAddMethodChange?: (method: "manual" | "scan") => void;
};
