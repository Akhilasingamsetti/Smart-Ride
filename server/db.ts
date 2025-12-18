import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@shared/schema";

export function createDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to create DB connection");
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });
  return { db, pool };
}

export type DB = ReturnType<typeof createDb>["db"];
