import { getDb } from "@/lib/db";
import { EmployeeError } from "@/lib/employees";
import { employeeTable } from "@/models/employee";
import { orderNoteTable } from "@/models/order-note";
import { ordersTable } from "@/models/orders";
import type { OrderNote, OrderNoteCreateInput, OrderNoteHistory, OrderNoteUpdateInput } from "@/types/order-notes";
import type { OrderActor } from "@/types/orders";
import { and, asc, eq, inArray } from "drizzle-orm";

function noteTime(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toOrderNote(row: {
  id: number | string;
  employeeId: number;
  employeeName: string;
  body: string;
  createdAt: Date | string;
}): OrderNote {
  return {
    id: String(row.id),
    employeeId: String(row.employeeId),
    employeeName: row.employeeName,
    body: row.body,
    createdAt: noteTime(row.createdAt),
  };
}

export async function listNotesForOrders(codes: string[]) {
  const notes = new Map<string, OrderNote[]>();
  if (codes.length === 0) return notes;
  const rows = await getDb()
    .select({
      id: orderNoteTable.id,
      orderCode: orderNoteTable.orderCode,
      employeeId: orderNoteTable.employeeId,
      employeeName: employeeTable.name,
      body: orderNoteTable.body,
      createdAt: orderNoteTable.createdAt,
    })
    .from(orderNoteTable)
    .innerJoin(employeeTable, eq(employeeTable.id, orderNoteTable.employeeId))
    .where(and(inArray(orderNoteTable.orderCode, codes), eq(orderNoteTable.isDeleted, false)))
    .orderBy(asc(orderNoteTable.createdAt), asc(orderNoteTable.id));
  for (const row of rows) {
    const list = notes.get(row.orderCode) ?? [];
    list.push(toOrderNote(row));
    notes.set(row.orderCode, list);
  }
  return notes;
}

function readHistories(value: unknown): OrderNoteHistory[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as { content?: unknown; updated_at?: unknown };
    if (typeof record.content !== "string" || typeof record.updated_at !== "string") return [];
    return [{ content: record.content, updated_at: record.updated_at }];
  });
}

function readCode(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  }
  return value.trim();
}

function readBody(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new EmployeeError("Nhập ghi chú.", 400);
  }
  return value.trim();
}

function readId(value: unknown) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  return id;
}

export function parseOrderNoteCreate(body: unknown): OrderNoteCreateInput {
  if (!body || typeof body !== "object") throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  const record = body as { code?: unknown; body?: unknown };
  return { code: readCode(record.code), body: readBody(record.body) };
}

export function parseOrderNoteUpdate(body: unknown): OrderNoteUpdateInput {
  if (!body || typeof body !== "object") throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  const record = body as { code?: unknown; id?: unknown; body?: unknown };
  return { code: readCode(record.code), id: readId(record.id), body: readBody(record.body) };
}

export function parseOrderNoteDelete(body: unknown) {
  if (!body || typeof body !== "object") throw new EmployeeError("Thiếu dữ liệu ghi chú.", 400);
  const record = body as { code?: unknown; id?: unknown };
  return { code: readCode(record.code), id: readId(record.id) };
}

async function requireOrder(code: string) {
  const [order] = await getDb()
    .select({ code: ordersTable.code })
    .from(ordersTable)
    .where(eq(ordersTable.code, code))
    .limit(1);
  if (!order) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
}

async function requireOwnNote(code: string, id: number, actor: OrderActor, action: "edit" | "delete") {
  const [note] = await getDb()
    .select({
      id: orderNoteTable.id,
      employeeId: orderNoteTable.employeeId,
      isDeleted: orderNoteTable.isDeleted,
    })
    .from(orderNoteTable)
    .where(and(eq(orderNoteTable.id, id), eq(orderNoteTable.orderCode, code)))
    .limit(1);
  if (!note || note.isDeleted) throw new EmployeeError("Không tìm thấy ghi chú.", 404);
  if (note.employeeId !== actor.id) {
    throw new EmployeeError(
      action === "edit" ? "Không thể sửa ghi chú của người khác." : "Không thể xóa ghi chú của người khác.",
      403,
    );
  }
}

export async function createOrderNote(actor: OrderActor, name: string, input: OrderNoteCreateInput) {
  await requireOrder(input.code);
  const [created] = await getDb()
    .insert(orderNoteTable)
    .values({
      orderCode: input.code,
      employeeId: actor.id,
      body: input.body,
    })
    .returning({
      id: orderNoteTable.id,
      employeeId: orderNoteTable.employeeId,
      body: orderNoteTable.body,
      createdAt: orderNoteTable.createdAt,
    });
  if (!created) throw new EmployeeError("Không thêm được ghi chú.", 500);
  return toOrderNote({ ...created, employeeName: name });
}

export async function updateOrderNote(actor: OrderActor, name: string, input: OrderNoteUpdateInput) {
  return getDb().transaction(async (tx) => {
    const [current] = await tx
      .select({
        id: orderNoteTable.id,
        employeeId: orderNoteTable.employeeId,
        isDeleted: orderNoteTable.isDeleted,
        body: orderNoteTable.body,
        createdAt: orderNoteTable.createdAt,
        updatedAt: orderNoteTable.updatedAt,
        histories: orderNoteTable.histories,
      })
      .from(orderNoteTable)
      .where(and(eq(orderNoteTable.id, input.id), eq(orderNoteTable.orderCode, input.code)))
      .limit(1)
      .for("update");
    if (!current || current.isDeleted) throw new EmployeeError("Không tìm thấy ghi chú.", 404);
    if (current.employeeId !== actor.id) {
      throw new EmployeeError("Không thể sửa ghi chú của người khác.", 403);
    }
    if (current.body === input.body) return toOrderNote({ ...current, employeeName: name });

    const histories = readHistories(current.histories);
    histories.push({ content: current.body, updated_at: noteTime(current.updatedAt) });
    const [updated] = await tx
      .update(orderNoteTable)
      .set({
        body: input.body,
        updatedAt: new Date(),
        histories,
      })
      .where(and(eq(orderNoteTable.id, input.id), eq(orderNoteTable.orderCode, input.code), eq(orderNoteTable.isDeleted, false)))
      .returning({
        id: orderNoteTable.id,
        employeeId: orderNoteTable.employeeId,
        body: orderNoteTable.body,
        createdAt: orderNoteTable.createdAt,
      });
    if (!updated) throw new EmployeeError("Không tìm thấy ghi chú.", 404);
    return toOrderNote({ ...updated, employeeName: name });
  });
}

export async function deleteOrderNote(actor: OrderActor, input: { code: string; id: number }) {
  await requireOwnNote(input.code, input.id, actor, "delete");
  const deleted = await getDb()
    .update(orderNoteTable)
    .set({ isDeleted: true })
    .where(and(eq(orderNoteTable.id, input.id), eq(orderNoteTable.orderCode, input.code), eq(orderNoteTable.isDeleted, false)))
    .returning({ id: orderNoteTable.id });
  if (deleted.length === 0) throw new EmployeeError("Không tìm thấy ghi chú.", 404);
}
