import { EmployeeDirectoryView } from "@/components/employees/employee-directory-view";
import { listEmployees } from "@/lib/employees";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Số thẻ",
};

export default async function EmployeePage() {
  const employees = await listEmployees();
  return <EmployeeDirectoryView employees={employees} />;
}
