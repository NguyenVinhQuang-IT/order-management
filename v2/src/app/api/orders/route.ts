import { apiError, apiResult } from "@/lib/api-result";
import { listOrders } from "@/lib/orders";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const processRaw = Number(url.searchParams.get("process"));
    const pageRaw = Number(url.searchParams.get("page"));
    const limitRaw = Number(url.searchParams.get("limit"));
    const employeeIds = (url.searchParams.get("cards") ?? "")
      .split(",")
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0);
    const result = await listOrders({
      query: url.searchParams.get("q") ?? "",
      processId: Number.isInteger(processRaw) && processRaw > 0 ? processRaw : null,
      from: url.searchParams.get("from") ?? "",
      to: url.searchParams.get("to") ?? "",
      employeeIds,
      page: Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1,
      limit: Number.isInteger(limitRaw) ? limitRaw : 50,
    });
    return apiResult(200, "", result);
  } catch (error) {
    return apiError(error);
  }
}
