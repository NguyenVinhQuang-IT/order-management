import type { ApiEnvelope } from "@/types/api";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderKey, OrderListQuery, OrderListResult, OrderUpdateInput } from "@/types/orders";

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

async function readMessage(response: Response) {
  const body = (await response.json()) as ApiEnvelope;
  if (body.status !== "success") throw new Error(body.message || "Có lỗi xảy ra");
  return body.message;
}

export async function updateOrder(input: OrderUpdateInput) {
  return readMessage(
    await fetch("/api/orders", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

export async function deleteOrders(items: OrderKey[]) {
  return readMessage(
    await fetch("/api/orders", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items }),
    }),
  );
}
