import type { EmployeeRecord, EmployeeRole } from "@/types/employee";
import type { ReactNode } from "react";

export type EmployeeDirectoryViewProps = {
  employees: EmployeeRecord[];
};

export type EmployeeFormValues = {
  id: string;
  name: string;
  scanCodes: string;
  role: EmployeeRole;
  password: string;
};

export type EmployeeDialogProps = {
  employee: EmployeeRecord | null;
  onClose: () => void;
  onSave: (values: EmployeeFormValues) => Promise<void>;
};

export type ConfirmDialogProps = {
  rows: EmployeeRecord[];
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export type OverlayProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};
