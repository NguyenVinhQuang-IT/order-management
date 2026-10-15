import type { Metadata } from "next";
import { EmployeeDirectoryView } from "@/components/employees/employee-directory-view";

export const metadata: Metadata = {
  title: "Số thẻ",
};

export default function EmployeePage() {
  return <EmployeeDirectoryView />;
}
