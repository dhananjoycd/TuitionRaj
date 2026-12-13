#!/usr/bin/env node
/**
 * Safe PostgreSQL database backup script for TuitionRaj.com.
 * Uses pg_dump (custom format) into a directory outside public/ and repo commits.
 * Usage:
 *   node scripts/backup-db.mjs [output-dir]
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));
loadEnvFile(path.resolve(process.cwd(), ".env.local"));

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  console.error("Error: DATABASE_URL is not set.");
  process.exit(1);
}

const outDir = path.resolve(process.argv[2] ?? path.join(process.cwd(), "storage", "backups"));
mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = path.join(outDir, `tuitionraj-${stamp}.dump`);

const result = spawnSync(
  "pg_dump",
  ["--format=custom", "--no-owner", "--no-privileges", `--file=${outFile}`, databaseUrl],
  { stdio: "inherit" },
);

if (result.error) {
  console.error("Failed to execute pg_dump. Ensure PostgreSQL client tools (pg_dump) are installed in PATH.");
  process.exit(1);
}

if (result.status !== 0) {
  console.error(`pg_dump exited with status ${result.status}`);
  process.exit(result.status ?? 1);
}

console.log(`Backup written safely to: ${outFile}`);
