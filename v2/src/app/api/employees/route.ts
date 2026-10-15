import { apiError, apiResult } from "@/lib/api-result";
import {
  createEmployee,
  deleteEmployees,
  listEmployees,
  parseEmployeeCreate,
  parseEmployeeIds,
} from "@/lib/employees";

export const runtime = "nodejs";

export async function GET() {
  try {
    return apiResult(200, "", { items: await listEmployees() });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const employee = await createEmployee(parseEmployeeCreate(await request.json()));
    return apiResult(201, "Đã thêm nhân viên.", employee);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as { ids?: unknown };
    const deleted = await deleteEmployees(parseEmployeeIds(body.ids));
    return apiResult(200, "Đã xóa nhân viên.", { deleted });
  } catch (error) {
    return apiError(error);
  }
}
