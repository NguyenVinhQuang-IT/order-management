import { EmployeeError } from "@/lib/employees";
import { getDb } from "@/lib/db";
import { processTable } from "@/models/process";
import type { OrderProcessOption } from "@/types/order-entry-view";
import type { ProcessSecondsUpdate } from "@/types/processes";
import { eq, inArray } from "drizzle-orm";

export async function listProcesses(): Promise<OrderProcessOption[]> {
  const rows = await getDb()
    .select({
      id: processTable.id,
      name: processTable.name,
      seconds: processTable.seconds,
    })
    .from(processTable)
    .orderBy(processTable.id);

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    seconds: row.seconds == null ? "" : String(row.seconds),
  }));
}

export function parseProcessSeconds(body: unknown): ProcessSecondsUpdate[] {
  if (!body || typeof body !== "object" || !Array.isArray((body as { items?: unknown }).items)) {
    throw new EmployeeError("Thiếu dữ liệu số giây.", 400);
  }
  const items = (body as { items: unknown[] }).items;
  if (items.length === 0) throw new EmployeeError("Thiếu dữ liệu số giây.", 400);

  const seen = new Set<number>();
  return items.map((item) => {
    if (!item || typeof item !== "object") throw new EmployeeError("Số giây không hợp lệ.", 400);
    const record = item as { id?: unknown; seconds?: unknown };
    const id = Number(record.id);
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) {
      throw new EmployeeError("Số giây không hợp lệ.", 400);
    }
    seen.add(id);
    if (record.seconds == null || record.seconds === "") return { id, seconds: null };
    const seconds = typeof record.seconds === "number" ? record.seconds : Number(record.seconds);
    if (!Number.isInteger(seconds) || seconds < 0 || seconds > 2_147_483_647) {
      throw new EmployeeError("Số giây không hợp lệ.", 400);
    }
    return { id, seconds };
  });
}

export async function updateProcessSeconds(items: ProcessSecondsUpdate[]) {
  const ids = items.map((item) => item.id);
  const existing = await getDb()
    .select({ id: processTable.id })
    .from(processTable)
    .where(inArray(processTable.id, ids));
  if (existing.length !== ids.length) throw new EmployeeError("Không tìm thấy công đoạn.", 404);

  const db = getDb();
  for (const item of items) {
    await db.update(processTable).set({ seconds: item.seconds }).where(eq(processTable.id, item.id));
  }
}
