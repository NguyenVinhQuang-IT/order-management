import { getDb } from "@/lib/db";
import { sql } from "drizzle-orm";

// ensure runtime is nodejs, not edge
export const runtime = "nodejs";

async function demo() {
  const rows = await getDb()
    .select({ demo: sql<number>`99` })
    .from(sql`(select 1) as demo_source`);
  return Response.json(rows);
}

export function GET() {
  return demo();
}

export function POST() {
  return demo();
}
