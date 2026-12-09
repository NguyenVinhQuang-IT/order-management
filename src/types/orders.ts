import type { EmployeeRole } from "@/types/employee";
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

export type OrderKey = {
  code: string;
  processId: number;
};

export type OrderCreateInput = {
  code: string;
  processId: number;
  note: string;
};

export type OrderAddFailure = {
  code: string;
  message: string;
};

export type OrderActor = {
  id: number;
  role: EmployeeRole;
};
