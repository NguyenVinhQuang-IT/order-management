import { apiError, apiResult } from "@/lib/api-result";
import { EmployeeError, deleteEmployees, getEmployee, parseEmployeeUpdate, updateEmployee } from "@/lib/employees";
import { requireManager } from "@/lib/require-manager";

export const runtime = "nodejs";

function readId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new EmployeeError("Nhập số thẻ.", 400);
  }
  return id;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireManager();
    const employee = await getEmployee(readId((await context.params).id));
    if (!employee) return apiResult(404, "Không tìm thấy nhân viên.");
    return apiResult(200, "", employee);
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireManager();
    const id = readId((await context.params).id);
    const employee = await updateEmployee(id, parseEmployeeUpdate(await request.json()));
    return apiResult(200, "Đã sửa nhân viên.", employee);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireManager();
    const id = readId((await context.params).id);
    const deleted = await deleteEmployees([id]);
    if (!deleted.includes(id)) return apiResult(404, "Không tìm thấy nhân viên.");
    return apiResult(200, "Đã xóa nhân viên.", { deleted });
  } catch (error) {
    return apiError(error);
  }
}
