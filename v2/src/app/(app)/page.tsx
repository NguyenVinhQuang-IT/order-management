import { OrderEntryView } from "@/components/orders/order-entry-view";
import { listEmployees } from "@/lib/employees";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nhập đơn",
};

export default async function OrderEntryPage() {
  const employees = await listEmployees();
  return (
    <OrderEntryView
      cards={employees.map((employee) => ({
        id: String(employee.id),
        name: employee.name,
      }))}
    />
  );
}
