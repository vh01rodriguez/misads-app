/**
 * Database Migration Runner
 * Ejecuta las migraciones SQL contra la BD Turso
 */

import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";

async function runMigrations() {
  const client = createClient({
    url: process.env.DATABASE_URL!,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });

  const migrationsDir = path.join(__dirname, "migrations");
  const migrationFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();

  console.log(`[DB] Running ${migrationFiles.length} migration(s)...`);

  for (const file of migrationFiles) {
    const filePath = path.join(migrationsDir, file);
    const sqlContent = fs.readFileSync(filePath, "utf-8");

    // Split into individual statements (handle comments and multiple statements)
    const statements = sqlContent
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("--"));

    try {
      console.log(`[DB] Running ${file} (${statements.length} statements)...`);
      
      for (let i = 0; i < statements.length; i++) {
        const stmt = statements[i] + ";";
        try {
          await client.execute(stmt);
        } catch (e: any) {
          // Ignore "table already exists" and similar non-fatal errors
          if (e.message?.includes("already exists") || e.message?.includes("UNIQUE constraint failed")) {
            console.log(`[DB] ⚠️  Skipping duplicate: ${stmt.substring(0, 50)}...`);
          } else {
            throw e;
          }
        }
      }
      
      console.log(`[DB] ✅ ${file} completed`);
    } catch (error: any) {
      console.error(`[DB] ❌ ${file} failed:`, error.message);
      throw error;
    }
  }

  console.log("[DB] All migrations completed successfully");
  await client.close();
}

// Run if called directly
if (require.main === module) {
  runMigrations().catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  });
}

export { runMigrations };
