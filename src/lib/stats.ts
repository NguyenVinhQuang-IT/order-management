import { getDb } from "@/lib/db";
import { listProcesses } from "@/lib/processes";
import { employeeTable } from "@/models/employee";
import { ordersTable } from "@/models/orders";
import { processTable } from "@/models/process";
import type {
  StatsDayRow,
  StatsEmployeeRow,
  StatsProcessCount,
  StatsProcessRow,
  StatsQuery,
  StatsResult,
} from "@/types/stats";
import { and, count, eq, gte, inArray, lt, or, sql, type SQL } from "drizzle-orm";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 366;

function likePattern(term: string) {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/** Mốc 00:00 giờ Việt Nam (+07) của ngày lịch, hoặc 00:00 ngày hôm sau. */
function vietnamDay(value: string, nextDay: boolean) {
  if (!DAY.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day + (nextDay ? 1 : 0), -7));
}

function vietnamToday() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${now.getUTCFullYear()}-${month}-${day}`;
}

function dayLabel(id: string) {
  return `${id.slice(8, 10)}/${id.slice(5, 7)}`;
}

function utcDay(value: string) {
  if (!DAY.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return Date.UTC(year, month - 1, day);
}

function isoDay(time: number) {
  const date = new Date(time);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

function latestDays(start: string, end: string) {
  let from = utcDay(start);
  let to = utcDay(end);
  if (from == null || to == null) return [];
  if (from > to) {
    const swap = from;
    from = to;
    to = swap;
  }
  const span = Math.round((to - from) / 86_400_000);
  const first = to - Math.min(span, MAX_DAYS - 1) * 86_400_000;
  const ids: string[] = [];
  for (let time = first; time <= to; time += 86_400_000) ids.push(isoDay(time));
  return ids;
}

function orderFilters(input: StatsQuery) {
  const filters: SQL[] = [];
  if (input.processIds.length > 0) filters.push(inArray(ordersTable.processId, input.processIds));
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
    const matches = terms.map((term) => sql`${ordersTable.code} ilike ${likePattern(term)} escape '\\'`);
    const combined = or(...matches);
    if (combined) filters.push(combined);
  }

  return filters.length > 0 ? and(...filters) : undefined;
}

function asCount(value: unknown) {
  const countValue = Number(value ?? 0);
  return Number.isFinite(countValue) ? countValue : 0;
}

function countsOf(map: Map<string, number>): StatsProcessCount[] {
  return [...map.entries()]
    .map(([id, countValue]) => ({ id, count: countValue }))
    .sort((left, right) => Number(left.id) - Number(right.id));
}

export async function queryStats(input: StatsQuery): Promise<StatsResult> {
  let from = input.from;
  let to = input.to;
  if (DAY.test(from) && DAY.test(to) && from > to) {
    const swap = from;
    from = to;
    to = swap;
  }
  const query = { ...input, from, to };
  const where = orderFilters(query);
  const db = getDb();
  const dayKey = sql<string>`to_char(${ordersTable.createdAt} at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD')`;
  const joinedProcess = eq(processTable.id, ordersTable.processId);

  const [totals, processRows, employeeRows, dayRows, catalog] = await Promise.all([
    db
      .select({
        total: count(),
        coCodes: sql<number>`count(distinct ${ordersTable.code}) filter (where upper(${ordersTable.code}) ~ '^CO[0-9]{11}$')`,
        pdCodes: sql<number>`count(distinct ${ordersTable.code}) filter (where upper(${ordersTable.code}) ~ '^PD[0-9]{9}$')`,
        soCodes: sql<number>`count(distinct ${ordersTable.code}) filter (where upper(${ordersTable.code}) ~ '^SO[0-9]{8,}$')`,
      })
      .from(ordersTable)
      .where(where),
    db
      .select({
        processId: ordersTable.processId,
        name: processTable.name,
        count: count(),
        seconds: sql<number>`coalesce(sum(${processTable.seconds}), 0)`,
      })
      .from(ordersTable)
      .leftJoin(processTable, joinedProcess)
      .where(where)
      .groupBy(ordersTable.processId, processTable.name),
    db
      .select({
        employeeId: ordersTable.employeeId,
        name: employeeTable.name,
        processId: ordersTable.processId,
        count: count(),
        seconds: sql<number>`coalesce(sum(${processTable.seconds}), 0)`,
      })
      .from(ordersTable)
      .leftJoin(processTable, joinedProcess)
      .leftJoin(employeeTable, eq(employeeTable.id, ordersTable.employeeId))
      .where(where)
      .groupBy(ordersTable.employeeId, employeeTable.name, ordersTable.processId),
    db
      .select({
        day: dayKey,
        processId: ordersTable.processId,
        count: count(),
      })
      .from(ordersTable)
      .where(where)
      .groupBy(dayKey, ordersTable.processId),
    listProcesses(),
  ]);

  const totalRow = totals[0];
  const processById = new Map(processRows.map((row) => [String(row.processId), row]));
  const processes: StatsProcessRow[] = catalog
    .filter((item) => processById.has(item.id) || query.processIds.includes(Number(item.id)))
    .map((item) => {
      const row = processById.get(item.id);
      return {
        id: item.id,
        label: item.name,
        count: asCount(row?.count),
        seconds: asCount(row?.seconds),
      };
    });
  for (const row of processRows) {
    const id = String(row.processId);
    if (processes.some((item) => item.id === id)) continue;
    processes.push({
      id,
      label: row.name ?? id,
      count: asCount(row.count),
      seconds: asCount(row.seconds),
    });
  }
  processes.sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, "vi"));

  const employees = new Map<string, StatsEmployeeRow & { parts: Map<string, number> }>();
  for (const row of employeeRows) {
    const id = String(row.employeeId);
    let bucket = employees.get(id);
    if (!bucket) {
      bucket = { id, name: row.name ?? "", count: 0, seconds: 0, byProcess: [], parts: new Map() };
      employees.set(id, bucket);
    }
    const rowCount = asCount(row.count);
    bucket.count += rowCount;
    bucket.seconds += asCount(row.seconds);
    bucket.parts.set(String(row.processId), rowCount);
  }

  const missingCards = query.employeeIds.filter((id) => !employees.has(String(id)));
  if (missingCards.length > 0) {
    const names = await db
      .select({ id: employeeTable.id, name: employeeTable.name })
      .from(employeeTable)
      .where(inArray(employeeTable.id, missingCards));
    const nameById = new Map(names.map((row) => [row.id, row.name]));
    for (const id of missingCards) {
      employees.set(String(id), {
        id: String(id),
        name: nameById.get(id) ?? "",
        count: 0,
        seconds: 0,
        byProcess: [],
        parts: new Map(),
      });
    }
  }

  const employeeList: StatsEmployeeRow[] = [...employees.values()]
    .map((bucket) => ({
      id: bucket.id,
      name: bucket.name,
      count: bucket.count,
      seconds: bucket.seconds,
      byProcess: countsOf(bucket.parts),
    }))
    .sort((left, right) => right.count - left.count || Number(left.id) - Number(right.id));

  const dayParts = new Map<string, Map<string, number>>();
  for (const row of dayRows) {
    let parts = dayParts.get(row.day);
    if (!parts) {
      parts = new Map();
      dayParts.set(row.day, parts);
    }
    parts.set(String(row.processId), asCount(row.count));
  }

  let dayIds: string[];
  if (!query.from && !query.to) {
    dayIds = [...dayParts.keys()].sort();
    if (dayIds.length > MAX_DAYS) dayIds = dayIds.slice(-MAX_DAYS);
  } else {
    const start = DAY.test(query.from) ? query.from : ([...dayParts.keys()].sort()[0] ?? query.to);
    const end = DAY.test(query.to) ? query.to : vietnamToday();
    dayIds = latestDays(start, end);
  }

  const days: StatsDayRow[] = dayIds.map((id) => ({
    id,
    label: dayLabel(id),
    byProcess: countsOf(dayParts.get(id) ?? new Map()),
  }));

  return {
    total: asCount(totalRow?.total),
    coCodes: asCount(totalRow?.coCodes),
    pdCodes: asCount(totalRow?.pdCodes),
    soCodes: asCount(totalRow?.soCodes),
    processes,
    employees: employeeList,
    days,
  };
}
