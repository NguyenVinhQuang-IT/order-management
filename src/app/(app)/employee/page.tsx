import { EmployeeDirectoryView } from "@/components/employees/employee-directory-view";
import { EmployeeError, listEmployees } from "@/lib/employees";
import { requireManager } from "@/lib/require-manager";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Số thẻ",
};

export default async function EmployeePage() {
  try {
    await requireManager();
  } catch (error) {
    if (error instanceof EmployeeError && error.status === 403) redirect("/");
    redirect("/login");
  }
  const employees = await listEmployees();
  return <EmployeeDirectoryView employees={employees} />;
}
