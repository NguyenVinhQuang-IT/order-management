import type { ApiEnvelope } from "@/types/api";
import type { EmployeeCreateInput, EmployeeUpdateInput } from "@/types/employee";

async function readApi<T>(response: Response): Promise<ApiEnvelope & T> {
  const body = (await response.json()) as ApiEnvelope & T;
  if (body.status !== "success") {
    throw new Error(body.message || "Có lỗi xảy ra");
  }
  return body;
}

export async function createEmployee(input: EmployeeCreateInput): Promise<void> {
  await readApi(
    await fetch("/api/employees", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

export async function updateEmployee(id: number, input: EmployeeUpdateInput): Promise<void> {
  await readApi(
    await fetch(`/api/employees/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

export async function removeEmployees(ids: number[]): Promise<void> {
  const response =
    ids.length === 1
      ? await fetch(`/api/employees/${ids[0]}`, { method: "DELETE" })
      : await fetch("/api/employees", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ids }),
        });
  await readApi(response);
}
