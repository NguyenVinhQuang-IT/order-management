import { EmployeeError, getEmployee } from "@/lib/employees";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { cookies } from "next/headers";

export async function requireManager() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  if (!session) throw new EmployeeError("Bạn chưa đăng nhập.", 401);

  const employee = await getEmployee(session.id);
  if (!employee) throw new EmployeeError("Bạn chưa đăng nhập.", 401);
  if (employee.role !== "manager") {
    throw new EmployeeError("Chỉ quản lý mới được xem, sửa và xóa nhân viên.", 403);
  }
  return employee;
}
