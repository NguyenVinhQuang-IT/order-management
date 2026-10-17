export type OrderRow = {
  id: string;
  code: string;
  process: string;
  employeeId: string;
  seconds: string;
  enteredAt: string;
  note: string;
};

export type OrderCardOption = {
  id: string;
  name: string;
};

export type OrderEntryViewProps = {
  cards: OrderCardOption[];
  orders: OrderRow[];
};
