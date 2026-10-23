import type { ReactNode } from "react";

export type OverlayProps = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
};
