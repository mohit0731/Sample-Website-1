import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const email = process.env.XYZ_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.XYZ_ADMIN_PASSWORD?.trim();
const name = process.env.XYZ_ADMIN_NAME?.trim() || "XYZ Creative Director";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Error: Set XYZ_ADMIN_EMAIL to a valid email address.");
  process.exit(1);
}

if (
  !password ||
  password.length < 10 ||
  !/[a-z]/.test(password) ||
  !/[A-Z]/.test(password) ||
  !/\d/.test(password) ||
  !/[^A-Za-z0-9]/.test(password)
) {
  console.error(
    "Error: Set XYZ_ADMIN_PASSWORD (>=10 chars, with uppercase, lowercase, digit, and special character)."
  );
  process.exit(1);
}

const dbPath =
  process.env.XYZ_DB_PATH?.trim() ||
  path.join(process.cwd(), "data", "xyz-store.db");

if (!fs.existsSync(dbPath)) {
  console.error(`Error: Database not found at ${dbPath}. Start the app or run migrations first.`);
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const derived = crypto.argon2Sync("argon2id", {
  message: password,
  nonce: salt,
  parallelism: 1,
  memory: 19456,
  passes: 2,
  tagLength: 32,
});
const hash = `argon2id$m=19456,t=2,p=1$${salt.toString("base64url")}$${derived.toString("base64url")}`;

const db = new DatabaseSync(dbPath);
const existing = db
  .prepare("SELECT id FROM customers WHERE email = ?")
  .get(email);
const now = new Date().toISOString();

if (existing) {
  db.prepare(
    "UPDATE customers SET name = ?, password_hash = ?, password_algo = 'argon2id', role = 'admin', email_verified = 1 WHERE id = ?"
  ).run(name, hash, existing.id);
  db.prepare(
    "UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL"
  ).run(now, existing.id);
  console.log(`Updated admin account and revoked prior sessions for ${email}`);
} else {
  db.prepare(
    "INSERT INTO customers (id, name, email, phone, password_hash, role, email_verified, password_algo, created_at) VALUES (?, ?, ?, '', ?, 'admin', 1, 'argon2id', ?)"
  ).run(crypto.randomUUID(), name, email, hash, now);
  console.log(`Created admin account for ${email}`);
}
db.close();
