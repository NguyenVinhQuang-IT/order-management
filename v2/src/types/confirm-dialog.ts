export type ConfirmDialogProps = {
  title: string;
  description: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  confirmLabel?: string;
  pendingLabel?: string;
};
