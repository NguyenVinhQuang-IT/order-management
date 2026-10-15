import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const employeeTable = pgTable("employee", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull(),
  scanCodes: text("scan_codes").array().notNull(),
});
