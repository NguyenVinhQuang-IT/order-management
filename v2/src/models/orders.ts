import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const ordersTable = pgTable("orders", {
  code: text("code").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  employeeId: integer("employee_id").notNull(),
  processId: integer("process_id").notNull(),
  note: text("note").notNull(),
});
