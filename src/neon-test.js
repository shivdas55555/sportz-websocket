import { sql } from "drizzle-orm";
import { db, pool } from "./db/db.js";
import { matches } from "./db/schema.js";

try {
  const rows = await db.select().from(matches);
  console.log("matches:", rows);

  const version = await db.execute(sql`SELECT version()`);
  console.log("Postgres version:", version.rows[0].version);
} finally {
  await pool.end();
}
