export type StatsQuery = {
  query: string;
  processIds: number[];
  employeeIds: number[];
  from: string;
  to: string;
};

export type StatsProcessCount = {
  id: string;
  count: number;
};

export type StatsProcessRow = {
  id: string;
  label: string;
  count: number;
  seconds: number;
};

export type StatsEmployeeRow = {
  id: string;
  name: string;
  count: number;
  seconds: number;
  byProcess: StatsProcessCount[];
};

export type StatsDayRow = {
  id: string;
  label: string;
  byProcess: StatsProcessCount[];
};

export type StatsResult = {
  total: number;
  coCodes: number;
  pdCodes: number;
  soCodes: number;
  processes: StatsProcessRow[];
  employees: StatsEmployeeRow[];
  days: StatsDayRow[];
};
