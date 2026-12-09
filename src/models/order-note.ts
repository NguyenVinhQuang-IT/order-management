import { sql } from "drizzle-orm";
import { bigint, boolean, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { OrderNoteHistory } from "@/types/order-notes";

export const orderNoteTable = pgTable("order_note", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
  orderCode: text("order_code").notNull(),
  processId: integer("process_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  histories: jsonb("histories").$type<OrderNoteHistory[]>().notNull().default(sql`'[]'::jsonb`),
  isDeleted: boolean("is_deleted").notNull().default(false),
});
