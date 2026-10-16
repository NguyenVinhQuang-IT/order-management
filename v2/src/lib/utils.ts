import { type EmployeeRecord } from "@/types/employee";

export { cn } from "cn"

export function roleLabel(role: EmployeeRecord["role"]) {
    return role === "manager" ? "Quản lý" : "Nhân viên";
}