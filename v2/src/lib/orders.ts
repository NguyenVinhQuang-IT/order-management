import { getDb } from "@/lib/db";
import { ordersTable } from "@/models/orders";
import { processTable } from "@/models/process";
import type { OrderKind, OrderRow } from "@/types/order-entry-view";
import { desc, eq } from "drizzle-orm";

const RECENT_ORDER_LIMIT = 50;

function orderKind(code: string): OrderKind {
  return code.startsWith("PD") ? "PD" : "CO";
}

export async function listRecentOrders(limit = RECENT_ORDER_LIMIT): Promise<OrderRow[]> {
  const rows = await getDb()
    .select({
      code: ordersTable.code,
      createdAt: ordersTable.createdAt,
      employeeId: ordersTable.employeeId,
      note: ordersTable.note,
      processName: processTable.name,
      seconds: processTable.seconds,
    })
    .from(ordersTable)
    .leftJoin(processTable, eq(processTable.id, ordersTable.processId))
    .orderBy(desc(ordersTable.createdAt), desc(ordersTable.code))
    .limit(limit);

  return rows.map((row) => {
    const enteredAt = row.createdAt.toISOString();
    return {
      id: `${row.code}|${enteredAt}`,
      code: row.code,
      kind: orderKind(row.code),
      process: row.processName ?? "",
      employeeId: String(row.employeeId),
      seconds: row.seconds == null ? "" : String(row.seconds),
      enteredAt,
      note: row.note,
    };
  });
}
