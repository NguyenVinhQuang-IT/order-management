import { StatsView } from "@/components/stats/stats-view";
import { getEmployee, listEmployees } from "@/lib/employees";
import { listProcesses } from "@/lib/processes";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { queryStats } from "@/lib/stats";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Thống kê",
};

export default async function DashboardPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  const [employees, processes, employee, initial] = await Promise.all([
    listEmployees(),
    listProcesses(),
    session ? getEmployee(session.id) : null,
    queryStats({ query: "", processIds: [], employeeIds: [], from: "", to: "" }),
  ]);
  if (!employee) redirect("/login");
  return (
    <StatsView
      cards={employees.map((item) => ({
        id: String(item.id),
        name: item.name,
      }))}
      processes={processes}
      initial={initial}
    />
  );
}
