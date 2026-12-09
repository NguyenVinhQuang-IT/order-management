import type { ReactNode } from "react";

export type BaseDialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
};
