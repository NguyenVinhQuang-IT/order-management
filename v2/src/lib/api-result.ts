import { EmployeeError } from "@/lib/employees";
import type { ApiEnvelope } from "@/types/api";

export function apiResult(statusCode: number, message: string, body: object = {}) {
  const payload: ApiEnvelope & object = {
    status: statusCode >= 400 ? "error" : "success",
    message,
    ...body,
  };
  return Response.json(payload, { status: statusCode });
}

export function apiError(error: unknown) {
  if (error instanceof EmployeeError) {
    return apiResult(error.status, error.message);
  }
  console.error(error);
  return apiResult(500, "Có lỗi xảy ra");
}
