import type { OrderRow } from "@/types/order-entry-view";

export type OrderListQuery = {
  query: string;
  processId: number | null;
  from: string;
  to: string;
  employeeIds: number[];
  page: number;
  limit: number;
};

export type OrderListResult = {
  items: OrderRow[];
  page: number;
  pageCount: number;
};
