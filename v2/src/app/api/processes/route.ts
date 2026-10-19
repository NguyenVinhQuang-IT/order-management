import { apiError, apiResult } from "@/lib/api-result";
import { EmployeeError, getEmployee } from "@/lib/employees";
import { parseProcessSeconds, updateProcessSeconds } from "@/lib/processes";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { cookies } from "next/headers";

export const runtime = "nodejs";

async function requireManagerForSeconds() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  if (!session) throw new EmployeeError("Bạn chưa đăng nhập.", 401);

  const employee = await getEmployee(session.id);
  if (!employee) throw new EmployeeError("Bạn chưa đăng nhập.", 401);
  if (employee.role !== "manager") {
    throw new EmployeeError("Chỉ quản lý mới được sửa số giây.", 403);
  }
  return employee;
}

export async function PUT(request: Request) {
  try {
    await requireManagerForSeconds();
    const items = parseProcessSeconds(await request.json());
    await updateProcessSeconds(items);
    return apiResult(200, "Đã sửa số giây.");
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu số giây.");
    return apiError(error);
  }
}
