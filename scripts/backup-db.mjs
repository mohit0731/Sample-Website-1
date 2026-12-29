import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath =
  process.env.XYZ_DB_PATH?.trim() ||
  path.join(process.cwd(), "data", "xyz-store.db");

if (!fs.existsSync(dbPath)) {
  console.error(`Database not found at ${dbPath}`);
  process.exit(1);
}

const backupDir = path.join(path.dirname(dbPath), "backups");
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outPath = path.join(backupDir, `xyz-store-${stamp}.db`);

const db = new DatabaseSync(dbPath);
const escaped = outPath.replace(/'/g, "''");
db.exec(`VACUUM INTO '${escaped}';`);
db.close();

console.log(`Created consistent SQLite snapshot at ${outPath}`);
