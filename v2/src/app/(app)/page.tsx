import { OrderEntryView } from "@/components/orders/order-entry-view";
import { listEmployees } from "@/lib/employees";
import { listRecentOrders } from "@/lib/orders";
import { listProcesses } from "@/lib/processes";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nhập đơn",
};

export default async function OrderEntryPage() {
  const [employees, processes, listed] = await Promise.all([
    listEmployees(),
    listProcesses(),
    listRecentOrders(),
  ]);
  return (
    <OrderEntryView
      cards={employees.map((employee) => ({
        id: String(employee.id),
        name: employee.name,
      }))}
      processes={processes}
      orders={listed.items}
      pageCount={listed.pageCount}
    />
  );
}
