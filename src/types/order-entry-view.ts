import type { OrderNote } from "@/types/order-notes";

export type OrderRow = {
  id: string;
  code: string;
  processId: string;
  process: string;
  employeeId: string;
  seconds: string;
  enteredAt: string;
  notes: OrderNote[];
};

export type OrderCardOption = {
  id: string;
  name: string;
};

export type OrderProcessOption = {
  id: string;
  name: string;
  seconds: string;
};

export type OrderEntryViewProps = {
  cards: OrderCardOption[];
  processes: OrderProcessOption[];
  orders: OrderRow[];
  pageCount: number;
  canManage: boolean;
  accountId: string | null;
};
