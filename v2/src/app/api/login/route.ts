import { getSql } from "@/lib/db";

export const runtime = "nodejs";

async function demo() {
  const rows = await getSql()`SELECT 99 as demo`;
  return Response.json(rows);
}

export function GET() {
  return demo();
}

export function POST() {
  return demo();
}
