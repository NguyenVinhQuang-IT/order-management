import { getDb } from "@/lib/db";
import { ordersTable } from "@/models/orders";
import { processTable } from "@/models/process";
import type { OrderRow } from "@/types/order-entry-view";
import type { OrderListQuery, OrderListResult } from "@/types/orders";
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

function toOrderRow(row: {
  code: string;
  createdAt: Date;
  employeeId: number;
  note: string;
  processName: string | null;
  seconds: number | null;
}): OrderRow {
  const enteredAt = row.createdAt.toISOString();
  return {
    id: `${row.code}|${enteredAt}`,
    code: row.code,
    process: row.processName ?? "",
    employeeId: String(row.employeeId),
    seconds: row.seconds == null ? "" : String(row.seconds),
    enteredAt,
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
      createdAt: ordersTable.createdAt,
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
