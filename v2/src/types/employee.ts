export type EmployeeRole = "employee" | "manager";

export type EmployeeRecord = {
  id: number;
  name: string;
  role: EmployeeRole;
  scanCodes: string[];
};

export type EmployeeCreateInput = {
  id: number;
  name: string;
  role: EmployeeRole;
  scanCodes: string[];
  password: string;
};

export type EmployeeUpdateInput = {
  name: string;
  role: EmployeeRole;
  scanCodes: string[];
  password?: string;
};
