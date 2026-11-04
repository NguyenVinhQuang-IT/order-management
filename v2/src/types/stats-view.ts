import type { OrderCardOption, OrderProcessOption } from "@/types/order-entry-view";
import type { StatsResult } from "@/types/stats";

export type StatsViewProps = {
  cards: OrderCardOption[];
  processes: OrderProcessOption[];
  initial: StatsResult;
};
