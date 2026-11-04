import type { ApiEnvelope } from "@/types/api";
import type { StatsQuery, StatsResult } from "@/types/stats";

function isStatsResult(value: ApiEnvelope & Partial<StatsResult>): value is ApiEnvelope & StatsResult {
  return (
    value.status === "success" &&
    typeof value.total === "number" &&
    typeof value.coCodes === "number" &&
    typeof value.pdCodes === "number" &&
    typeof value.soCodes === "number" &&
    Array.isArray(value.processes) &&
    Array.isArray(value.employees) &&
    Array.isArray(value.days)
  );
}

export async function loadStats(input: StatsQuery): Promise<StatsResult> {
  const params = new URLSearchParams();
  if (input.query.trim()) params.set("q", input.query);
  if (input.processIds.length > 0) params.set("processes", input.processIds.join(","));
  if (input.employeeIds.length > 0) params.set("cards", input.employeeIds.join(","));
  if (input.from) params.set("from", input.from);
  if (input.to) params.set("to", input.to);
  const response = await fetch(`/api/stats?${params}`);
  const body = (await response.json()) as ApiEnvelope & Partial<StatsResult>;
  if (!isStatsResult(body)) throw new Error(body.message || "Có lỗi xảy ra");
  return {
    total: body.total,
    coCodes: body.coCodes,
    pdCodes: body.pdCodes,
    soCodes: body.soCodes,
    processes: body.processes,
    employees: body.employees,
    days: body.days,
  };
}
