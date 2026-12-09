import { OrderEntryView } from "@/components/orders/order-entry-view";
import { getEmployee, listEmployees } from "@/lib/employees";
import { listRecentOrders } from "@/lib/orders";
import { listProcesses } from "@/lib/processes";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Nhập đơn",
};

export default async function OrderEntryPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  const [employees, processes, listed, current] = await Promise.all([
    listEmployees(),
    listProcesses(),
    listRecentOrders(),
    session ? getEmployee(session.id) : null,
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
      canManage={current?.role === "manager"}
      accountId={current ? String(current.id) : null}
    />
  );
}
