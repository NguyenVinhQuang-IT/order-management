import type { OrderCardOption, OrderProcessOption } from "@/types/order-entry-view";

export type StatsViewProps = {
  cards: OrderCardOption[];
  processes: OrderProcessOption[];
};
