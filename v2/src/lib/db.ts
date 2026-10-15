import { SQL } from "bun";
import { drizzle, type BunSQLDatabase } from "drizzle-orm/bun-sql";

const globalForDb = globalThis as unknown as {
  sql?: SQL;
  db?: BunSQLDatabase;
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  if (!value) {
    throw new Error(`Thiếu ${name}.`);
  }
  return value;
}

export function getSql() {
  if (!globalForDb.sql) {
    const port = Number(process.env.DATABASE_PORT ?? 5432);
    if (!Number.isInteger(port) || port <= 0) {
      throw new Error("DATABASE_PORT không hợp lệ.");
    }
    globalForDb.sql = new SQL({
      adapter: "postgres",
      hostname: requiredEnv("DATABASE_HOST"),
      port,
      database: requiredEnv("DATABASE_NAME"),
      username: requiredEnv("DATABASE_USER"),
      password: process.env.DATABASE_PASSWORD ?? "",
      max: 5,
    });
  }
  return globalForDb.sql;
}

export function getDb() {
  if (!globalForDb.db) {
    globalForDb.db = drizzle({ client: getSql() });
  }
  return globalForDb.db;
}
