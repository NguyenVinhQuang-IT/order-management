import { getDb } from "@/lib/db";
import { EmployeeError } from "@/lib/employees";
import { listNotesForOrders, orderNoteKey } from "@/lib/order-notes";
import { acceptProcessCode, processCodeMessage, processCodeRule } from "@/lib/process-codes";
import { orderNoteTable } from "@/models/order-note";
import { ordersTable } from "@/models/orders";
import { processTable } from "@/models/process";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderActor, OrderCreateInput, OrderKey, OrderListQuery, OrderListResult } from "@/types/orders";
import { and, count, desc, eq, gte, inArray, lt, or, sql, type SQL } from "drizzle-orm";

export const ORDER_PAGE_SIZES = [50, 100, 200, 300] as const;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function pageLimit(limit: number) {
  return (ORDER_PAGE_SIZES as readonly number[]).includes(limit) ? limit : ORDER_PAGE_SIZES[0];
}

function vietnamDay(value: string, nextDay: boolean) {
  if (!DAY.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day + (nextDay ? 1 : 0), -7));
}

function likePattern(term: string) {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

function orderFilters(input: OrderListQuery) {
  const filters: SQL[] = [];
  if (input.processId != null) filters.push(eq(ordersTable.processId, input.processId));
  if (input.employeeIds.length > 0) filters.push(inArray(ordersTable.employeeId, input.employeeIds));

  const from = vietnamDay(input.from, false);
  const to = vietnamDay(input.to, true);
  if (from) filters.push(gte(ordersTable.createdAt, from));
  if (to) filters.push(lt(ordersTable.createdAt, to));

  const terms = input.query
    .split(/\r?\n/)
    .map((term) => term.trim())
    .filter(Boolean);
  if (terms.length > 0) {
    const matches = terms.map((term) => {
      const pattern = likePattern(term);
      return or(
        sql`${ordersTable.code} ilike ${pattern} escape '\\'`,
        sql`exists (select 1 from order_note where order_note.order_code = ${ordersTable.code} and order_note.process_id = ${ordersTable.processId} and order_note.is_deleted = false and order_note.body ilike ${pattern} escape '\\')`,
        sql`${processTable.name} ilike ${pattern} escape '\\'`,
        sql`cast(${ordersTable.employeeId} as text) ilike ${pattern} escape '\\'`,
      );
    });
    const combined = or(...matches);
    if (combined) filters.push(combined);
  }

  return filters.length > 0 ? and(...filters) : undefined;
}

function enteredAtText() {
  return sql<string>`to_char(${ordersTable.createdAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;
}

function orderKeysFilter(items: OrderKey[]) {
  const filters = items.map((item) => and(eq(ordersTable.code, item.code), eq(ordersTable.processId, item.processId)));
  return or(...filters);
}

function toOrderRow(
  row: {
    code: string;
    processId: number;
    enteredAt: string;
    employeeId: number;
    processName: string | null;
    seconds: number | null;
  },
  notes: OrderRow["notes"],
): OrderRow {
  return {
    id: `${row.code}|${row.processId}|${row.enteredAt}`,
    code: row.code,
    processId: String(row.processId),
    process: row.processName ?? "",
    employeeId: String(row.employeeId),
    seconds: row.seconds == null ? "" : String(row.seconds),
    enteredAt: row.enteredAt,
    notes,
  };
}

export async function listOrders(input: OrderListQuery): Promise<OrderListResult> {
  const limit = pageLimit(input.limit);
  const where = orderFilters(input);
  const db = getDb();
  const joined = eq(processTable.id, ordersTable.processId);
  const [counted] = await db
    .select({ total: count() })
    .from(ordersTable)
    .leftJoin(processTable, joined)
    .where(where);
  const total = Number(counted?.total ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(1, input.page || 1), pageCount);
  const rows = await db
    .select({
      code: ordersTable.code,
      processId: ordersTable.processId,
      enteredAt: enteredAtText(),
      employeeId: ordersTable.employeeId,
      processName: processTable.name,
      seconds: processTable.seconds,
    })
    .from(ordersTable)
    .leftJoin(processTable, joined)
    .where(where)
    .orderBy(desc(ordersTable.createdAt), desc(ordersTable.code))
    .limit(limit)
    .offset((page - 1) * limit);
  const notes = await listNotesForOrders(rows.map((row) => ({ code: row.code, processId: row.processId })));

  return {
    items: rows.map((row) => toOrderRow(row, notes.get(orderNoteKey(row.code, row.processId)) ?? [])),
    page,
    pageCount,
  };
}

export async function listRecentOrders(): Promise<OrderListResult> {
  return listOrders({
    query: "",
    processId: null,
    from: "",
    to: "",
    employeeIds: [],
    page: 1,
    limit: ORDER_PAGE_SIZES[0],
  });
}

function readOrderKey(value: unknown): OrderKey {
  if (!value || typeof value !== "object") throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  const record = value as { code?: unknown; processId?: unknown };
  if (typeof record.code !== "string" || record.code === "") {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  const processId = typeof record.processId === "number" ? record.processId : Number(record.processId);
  if (!Number.isInteger(processId) || processId <= 0) throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  return { code: record.code, processId };
}

function isPostgresCode(error: unknown, code: string): boolean {
  if (!error || typeof error !== "object") return false;
  const current = error as { code?: unknown; errno?: unknown; cause?: unknown };
  if (current.code === code || String(current.errno ?? "") === code) return true;
  return isPostgresCode(current.cause, code);
}

export function parseOrderCreate(body: unknown): OrderCreateInput {
  if (!body || typeof body !== "object") throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  const record = body as { code?: unknown; processId?: unknown; note?: unknown };
  if (typeof record.code !== "string" || record.code.trim() === "") {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  const processId = typeof record.processId === "number" ? record.processId : Number(record.processId);
  if (!Number.isInteger(processId) || processId <= 0) throw new EmployeeError("Chọn công đoạn.", 400);
  const note = typeof record.note === "string" ? record.note.trim() : "";
  return { code: record.code.trim(), processId, note };
}

export async function createOrder(actor: OrderActor, input: OrderCreateInput) {
  const [process] = await getDb()
    .select({ id: processTable.id })
    .from(processTable)
    .where(eq(processTable.id, input.processId))
    .limit(1);
  if (!process) throw new EmployeeError("Chọn công đoạn.", 400);
  if (!processCodeRule(process.id)) throw new EmployeeError("Công đoạn này chưa nhận mã.", 400);
  const code = acceptProcessCode(process.id, input.code);
  if (!code) throw new EmployeeError(processCodeMessage(process.id), 400);

  try {
    await getDb().transaction(async (tx) => {
      await tx.insert(ordersTable).values({
        code,
        createdAt: new Date(),
        employeeId: actor.id,
        processId: process.id,
      });
      if (input.note) {
        await tx.insert(orderNoteTable).values({
          orderCode: code,
          processId: process.id,
          employeeId: actor.id,
          body: input.note,
        });
      }
    });
  } catch (error) {
    if (isPostgresCode(error, "23505")) throw new EmployeeError("Mã đơn đã tồn tại.", 409);
    throw error;
  }
}

export function parseOrderDelete(body: unknown): OrderKey[] {
  if (!body || typeof body !== "object" || !Array.isArray((body as { items?: unknown }).items)) {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  const items = (body as { items: unknown[] }).items;
  if (items.length === 0 || items.length > 300) {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  const seen = new Set<string>();
  const keys: OrderKey[] = [];
  for (const item of items) {
    const key = readOrderKey(item);
    const token = orderNoteKey(key.code, key.processId);
    if (seen.has(token)) continue;
    seen.add(token);
    keys.push(key);
  }
  return keys;
}

function assertOwner(actor: OrderActor, employeeId: number) {
  if (actor.role === "manager" || actor.id === employeeId) return;
  throw new EmployeeError("Không thể xóa đơn của người khác.", 403);
}

export async function deleteOrders(actor: OrderActor, items: OrderKey[]) {
  await getDb().transaction(async (tx) => {
    const found = await tx
      .select({
        code: ordersTable.code,
        processId: ordersTable.processId,
        employeeId: ordersTable.employeeId,
      })
      .from(ordersTable)
      .where(orderKeysFilter(items));
    if (found.length !== items.length) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
    for (const row of found) assertOwner(actor, row.employeeId);
    const deleted = await tx
      .delete(ordersTable)
      .where(orderKeysFilter(items))
      .returning({ code: ordersTable.code, processId: ordersTable.processId });
    if (deleted.length !== items.length) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
  });
}
