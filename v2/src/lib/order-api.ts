import type { ApiEnvelope } from "@/types/api";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderListQuery, OrderListResult } from "@/types/orders";

async function readOrders(response: Response): Promise<OrderListResult> {
  const body = (await response.json()) as ApiEnvelope & {
    items?: OrderRow[];
    page?: number;
    pageCount?: number;
  };
  if (body.status !== "success" || !Array.isArray(body.items)) {
    throw new Error(body.message || "Có lỗi xảy ra");
  }
  return {
    items: body.items,
    page: body.page ?? 1,
    pageCount: body.pageCount ?? 1,
  };
}

export async function loadOrders(input: OrderListQuery): Promise<OrderListResult> {
  const params = new URLSearchParams();
  if (input.query.trim()) params.set("q", input.query);
  if (input.processId != null) params.set("process", String(input.processId));
  if (input.from) params.set("from", input.from);
  if (input.to) params.set("to", input.to);
  if (input.employeeIds.length > 0) params.set("cards", input.employeeIds.join(","));
  params.set("page", String(input.page));
  params.set("limit", String(input.limit));
  return readOrders(await fetch(`/api/orders?${params}`));
}
