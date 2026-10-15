import type { Metadata } from "next";
import { StatsView } from "@/components/stats/stats-view";

export const metadata: Metadata = {
  title: "Thống kê",
};

export default function DashboardPage() {
  return <StatsView />;
}
