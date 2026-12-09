import { apiError, apiResult } from "@/lib/api-result";
import { EmployeeError, getEmployee } from "@/lib/employees";
import {
  createOrderNote,
  deleteOrderNote,
  parseOrderNoteCreate,
  parseOrderNoteDelete,
  parseOrderNoteUpdate,
  updateOrderNote,
} from "@/lib/order-notes";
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

export async function POST(request: Request) {
  try {
    const employee = await requireSignedIn();
    const input = parseOrderNoteCreate(await request.json());
    const note = await createOrderNote(employee, employee.name, input);
    return apiResult(200, "Đã thêm ghi chú.", { note });
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu ghi chú.");
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const employee = await requireSignedIn();
    const input = parseOrderNoteUpdate(await request.json());
    const note = await updateOrderNote(employee, employee.name, input);
    return apiResult(200, "Đã sửa ghi chú.", { note });
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu ghi chú.");
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const employee = await requireSignedIn();
    const input = parseOrderNoteDelete(await request.json());
    await deleteOrderNote(employee, input);
    return apiResult(200, "Đã xóa ghi chú.");
  } catch (error) {
    if (error instanceof SyntaxError) return apiResult(400, "Thiếu dữ liệu ghi chú.");
    return apiError(error);
  }
}
