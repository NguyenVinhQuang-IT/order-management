import { apiError, apiResult } from "@/lib/api-result";
import { authenticateEmployee } from "@/lib/employees";
import { signSession } from "@/lib/session-token";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { id?: unknown; password?: unknown; role?: unknown };
    const employee = await authenticateEmployee(Number(body.id), String(body.password ?? ""), String(body.role ?? ""));
    const token = await signSession({ id: employee.id, role: employee.role });
    return apiResult(200, "Đã đăng nhập.", { token });
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu đăng nhập.");
    return apiError(error);
  }
}
