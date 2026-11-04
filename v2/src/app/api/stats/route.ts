import { apiError, apiResult } from "@/lib/api-result";
import { EmployeeError, getEmployee } from "@/lib/employees";
import { queryStats } from "@/lib/stats";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { cookies } from "next/headers";

export const runtime = "nodejs";

function idList(value: string | null) {
  const seen = new Set<number>();
  for (const part of (value ?? "").split(",")) {
    const id = Number(part);
    if (Number.isInteger(id) && id > 0) seen.add(id);
  }
  return [...seen];
}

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
    const result = await queryStats({
      query: url.searchParams.get("q") ?? "",
      processIds: idList(url.searchParams.get("processes")),
      employeeIds: idList(url.searchParams.get("cards")),
      from: url.searchParams.get("from") ?? "",
      to: url.searchParams.get("to") ?? "",
    });
    return apiResult(200, "", result);
  } catch (error) {
    return apiError(error);
  }
}
