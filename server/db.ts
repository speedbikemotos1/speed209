
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@shared/schema";

// In production, use the Supabase database URL if available
const connectionString =
  process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL!;

const sslMode = process.env.SUPABASE_DATABASE_URL ? "require" : false;

const client = postgres(connectionString, {
  ssl: sslMode,
});
export const db = drizzle(client, { schema });

// Run any pending schema migrations that drizzle-kit can't apply remotely
export async function runMigrations() {
  const raw = postgres(connectionString, { ssl: sslMode, max: 1 });
  try {
    // Add dismissed column to user_notifications if it doesn't exist
    await raw`
      ALTER TABLE user_notifications
      ADD COLUMN IF NOT EXISTS dismissed BOOLEAN NOT NULL DEFAULT FALSE
    `;
    // Create product_prices table if it doesn't exist
    await raw`
      CREATE TABLE IF NOT EXISTS product_prices (
        id SERIAL PRIMARY KEY,
        number INTEGER NOT NULL,
        designation TEXT NOT NULL,
        prix_vente_ttc DOUBLE PRECISION NOT NULL
      )
    `;
    console.log("[migrations] Schema is up to date.");
  } catch (err: any) {
    console.error("[migrations] Warning:", err.message);
  } finally {
    await raw.end();
  }

}
