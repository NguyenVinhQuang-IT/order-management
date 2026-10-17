import { getDb } from "@/lib/db";
import { processTable } from "@/models/process";
import type { OrderProcessOption } from "@/types/order-entry-view";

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
