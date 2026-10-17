export type OrderKind = "CO" | "PD";

export type OrderRow = {
  id: string;
  code: string;
  kind: OrderKind;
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
