import { apiError, apiResult } from "@/lib/api-result";
import { EmployeeError, getEmployee } from "@/lib/employees";
import { createOrder, deleteOrders, listOrders, parseOrderCreate, parseOrderDelete } from "@/lib/orders";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { cookies } from "next/headers";

export const runtime = "nodejs";

async function requireSignedIn() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  if (!session) throw new EmployeeError("Bạn chưa đăng nhập.", 401);

  const employee = await getEmployee(session.id);
  if (!employee) throw new EmployeeError("Bạn chưa đăng nhập.", 401);
  return employee;
}

export async function GET(request: Request) {
  try {
    await requireSignedIn();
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

export async function POST(request: Request) {
  try {
    const employee = await requireSignedIn();
    const input = parseOrderCreate(await request.json());
    await createOrder(employee, input);
    return apiResult(200, "Đã thêm đơn.");
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu đơn hàng.");
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const employee = await requireSignedIn();
    const items = parseOrderDelete(await request.json());
    await deleteOrders(employee, items);
    return apiResult(200, "Đã xóa đơn.");
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu đơn hàng.");
    return apiError(error);
  }
}
