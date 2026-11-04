import { StatsView } from "@/components/stats/stats-view";
import { getEmployee } from "@/lib/employees";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Thống kê",
};

export default async function DashboardPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  const employee = session ? await getEmployee(session.id) : null;
  if (!employee) redirect("/login");
  return <StatsView />;
}
