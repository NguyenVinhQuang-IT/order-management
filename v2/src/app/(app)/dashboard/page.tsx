import { StatsView } from "@/components/stats/stats-view";
import { EmployeeError } from "@/lib/employees";
import { requireManager } from "@/lib/require-manager";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Thống kê",
};

export default async function DashboardPage() {
  try {
    await requireManager();
  } catch (error) {
    if (error instanceof EmployeeError && error.status === 403) redirect("/");
    redirect("/login");
  }
  return <StatsView />;
}
