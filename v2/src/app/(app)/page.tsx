import type { Metadata } from "next";
import { OrderEntryView } from "@/components/orders/order-entry-view";

export const metadata: Metadata = {
  title: "Nhập đơn",
};

export default function OrderEntryPage() {
  return <OrderEntryView />;
}
