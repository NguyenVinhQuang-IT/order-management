import type { OrderCardOption } from "@/types/order-entry-view";

export type CardFilterFieldProps = {
  cards: OrderCardOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
};
