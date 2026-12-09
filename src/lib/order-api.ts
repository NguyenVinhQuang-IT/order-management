import type { ApiEnvelope } from "@/types/api";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderNote } from "@/types/order-notes";
import type { OrderCreateInput, OrderKey, OrderListQuery, OrderListResult } from "@/types/orders";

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

export async function createOrder(input: OrderCreateInput) {
  return readMessage(
    await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

async function readNote(response: Response) {
  const body = (await response.json()) as ApiEnvelope & { note?: OrderNote };
  if (body.status !== "success" || !body.note) throw new Error(body.message || "Có lỗi xảy ra");
  return { message: body.message, note: body.note };
}

export async function createOrderNote(code: string, processId: number, body: string) {
  return readNote(
    await fetch("/api/order-notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, processId, body }),
    }),
  );
}

export async function updateOrderNote(code: string, processId: number, id: string, body: string) {
  return readNote(
    await fetch("/api/order-notes", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, processId, id, body }),
    }),
  );
}

export async function deleteOrderNote(code: string, processId: number, id: string) {
  return readMessage(
    await fetch("/api/order-notes", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, processId, id }),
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
