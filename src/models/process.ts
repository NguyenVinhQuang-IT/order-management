import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const processTable = pgTable("process", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  seconds: integer("seconds"),
});
