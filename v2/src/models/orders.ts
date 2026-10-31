import { integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const ordersTable = pgTable(
  "orders",
  {
    code: text("code").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
    employeeId: integer("employee_id").notNull(),
    processId: integer("process_id").notNull(),
  },
  (table) => [primaryKey({ columns: [table.code, table.processId], name: "orders_pkey" })],
);
