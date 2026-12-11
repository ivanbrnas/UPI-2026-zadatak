// Jednokratno postavljanje projekta (pokrece ga postavljanje.bat)
// 1) npm install za backend i frontend
// 2) pita za PostgreSQL korisnika i lozinku i zapisuje backend/.env
// 3) kreira bazu i tablice ako ne postoje
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const backend = path.join(root, 'backend');
const frontend = path.join(root, 'frontend');
const DB_NAME = 'upravljanje_zadacima';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = async (q, def) => (await rl.question(def ? `${q} [${def}]: ` : `${q}: `)).trim() || def || '';

function step(t) { console.log(`\n=== ${t} ===`); }

step('1/3 Instalacija paketa (moze potrajati par minuta)');
execSync('npm install', { cwd: backend, stdio: 'inherit' });
execSync('npm install', { cwd: frontend, stdio: 'inherit' });

const require = createRequire(path.join(backend, 'package.json'));
const pg = require('pg');

step('2/3 Spajanje na PostgreSQL');
let cfg;
for (;;) {
  cfg = {
    host: 'localhost',
    port: Number(await ask('Port', '5432')),
    user: await ask('Korisnik', 'postgres'),
    password: await ask('Lozinka koju si postavio pri instalaciji PostgreSQL-a'),
  };
  const c = new pg.Client({ ...cfg, database: 'postgres' });
  try {
    await c.connect();
    const r = await c.query('SELECT 1 FROM pg_database WHERE datname = $1', [DB_NAME]);
    if (!r.rowCount) {
      await c.query(`CREATE DATABASE ${DB_NAME}`);
      console.log(`Baza "${DB_NAME}" je kreirana.`);
    } else {
      console.log(`Baza "${DB_NAME}" vec postoji.`);
    }
    await c.end();
    break;
  } catch (err) {
    await c.end().catch(() => {});
    console.log(`\nNe mogu se spojiti: ${err.message}`);
    console.log('Provjeri lozinku i radi li PostgreSQL servis, pa pokusaj ponovno.\n');
  }
}

const env = [
  'PORT=4000',
  'PGHOST=localhost',
  `PGPORT=${cfg.port}`,
  `PGUSER=${cfg.user}`,
  `PGPASSWORD=${cfg.password}`,
  `PGDATABASE=${DB_NAME}`,
  `JWT_SECRET=${crypto.randomBytes(32).toString('hex')}`,
  'CLIENT_URL=http://localhost:5173',
  '',
].join('\n');
fs.writeFileSync(path.join(backend, '.env'), env);
console.log('Zapisano backend/.env');

step('3/3 Tablice');
const db = new pg.Client({ ...cfg, database: DB_NAME });
await db.connect();
const t = await db.query("SELECT to_regclass('public.korisnik') AS t");
if (t.rows[0].t) {
  console.log('Tablice vec postoje - podaci su sacuvani.');
} else {
  await db.query(fs.readFileSync(path.join(backend, 'db', 'schema.sql'), 'utf8'));
  console.log('Tablice su kreirane.');
}
await db.end();
rl.close();

console.log('\nGotovo! Aplikaciju pokreces s pokreni.bat');
