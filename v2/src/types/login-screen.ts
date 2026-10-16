export type LoginRole = "employee" | "manager";

export type LoginFieldErrors = {
  role?: string;
  employeeId?: string;
  password?: string;
  form?: string;
};
