import type { OrderProcessOption } from "@/types/order-entry-view";

export type ProcessFilterFieldProps = {
  processes: OrderProcessOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
};
