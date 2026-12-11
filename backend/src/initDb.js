// Kreira tablice iz db/schema.sql (BRISE postojece podatke!)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(dir, '..', 'db', 'schema.sql'), 'utf8');

try {
  await pool.query(sql);
  console.log('Baza inicijalizirana.');
} catch (err) {
  console.error('Greska pri inicijalizaciji baze:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
