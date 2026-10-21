import { getDb } from "@/lib/db";
import { EmployeeError } from "@/lib/employees";
import { ordersTable } from "@/models/orders";
import { processTable } from "@/models/process";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderActor, OrderKey, OrderListQuery, OrderListResult, OrderUpdateInput } from "@/types/orders";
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
        sql`${ordersTable.note} ilike ${pattern} escape '\\'`,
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

const ENTERED_AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;

function orderKeyFilter(code: string, enteredAt: string): SQL {
  return sql`${ordersTable.code} = ${code} and ${ordersTable.createdAt} = ${enteredAt}::timestamptz`;
}

function orderKeysFilter(items: OrderKey[]): SQL {
  return sql.join(
    items.map((item) => orderKeyFilter(item.code, item.enteredAt)),
    sql` or `,
  );
}

function toOrderRow(row: {
  code: string;
  enteredAt: string;
  employeeId: number;
  note: string;
  processName: string | null;
  seconds: number | null;
}): OrderRow {
  return {
    id: `${row.code}|${row.enteredAt}`,
    code: row.code,
    process: row.processName ?? "",
    employeeId: String(row.employeeId),
    seconds: row.seconds == null ? "" : String(row.seconds),
    enteredAt: row.enteredAt,
    note: row.note,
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
      enteredAt: enteredAtText(),
      employeeId: ordersTable.employeeId,
      note: ordersTable.note,
      processName: processTable.name,
      seconds: processTable.seconds,
    })
    .from(ordersTable)
    .leftJoin(processTable, joined)
    .where(where)
    .orderBy(desc(ordersTable.createdAt), desc(ordersTable.code))
    .limit(limit)
    .offset((page - 1) * limit);

  return { items: rows.map(toOrderRow), page, pageCount };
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
  const record = value as { code?: unknown; enteredAt?: unknown };
  if (typeof record.code !== "string" || record.code === "") {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  if (typeof record.enteredAt !== "string" || !ENTERED_AT.test(record.enteredAt)) {
    throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  }
  return { code: record.code, enteredAt: record.enteredAt };
}

export function parseOrderUpdate(body: unknown): OrderUpdateInput {
  const key = readOrderKey(body);
  const record = body as { note?: unknown };
  if (typeof record.note !== "string") throw new EmployeeError("Thiếu dữ liệu đơn hàng.", 400);
  return { ...key, note: record.note.trim() };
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
    const token = `${key.code}\0${key.enteredAt}`;
    if (seen.has(token)) continue;
    seen.add(token);
    keys.push(key);
  }
  return keys;
}

function assertOwner(actor: OrderActor, employeeId: number, action: "edit" | "delete") {
  if (actor.role === "manager" || actor.id === employeeId) return;
  throw new EmployeeError(
    action === "edit" ? "Không thể sửa đơn của người khác." : "Không thể xóa đơn của người khác.",
    403,
  );
}

export async function updateOrder(actor: OrderActor, input: OrderUpdateInput) {
  await getDb().transaction(async (tx) => {
    const [current] = await tx
      .select({ employeeId: ordersTable.employeeId })
      .from(ordersTable)
      .where(orderKeyFilter(input.code, input.enteredAt))
      .limit(1);
    if (!current) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
    assertOwner(actor, current.employeeId, "edit");

    const updated = await tx
      .update(ordersTable)
      .set({ note: input.note })
      .where(orderKeyFilter(input.code, input.enteredAt))
      .returning({ code: ordersTable.code });
    if (updated.length === 0) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
  });
}

export async function deleteOrders(actor: OrderActor, items: OrderKey[]) {
  await getDb().transaction(async (tx) => {
    const found = await tx
      .select({
        code: ordersTable.code,
        employeeId: ordersTable.employeeId,
        enteredAt: enteredAtText(),
      })
      .from(ordersTable)
      .where(orderKeysFilter(items));
    if (found.length !== items.length) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
    for (const row of found) assertOwner(actor, row.employeeId, "delete");
    const deleted = await tx
      .delete(ordersTable)
      .where(orderKeysFilter(items))
      .returning({ code: ordersTable.code });
    if (deleted.length !== items.length) throw new EmployeeError("Không tìm thấy đơn hàng.", 404);
  });
}
