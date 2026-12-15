import pg from 'pg';
import 'dotenv/config';

// DATE stupce vracaj kao tekst 'YYYY-MM-DD' (bez pomaka zbog vremenske zone)
pg.types.setTypeParser(1082, (v) => v);

// Koristi DATABASE_URL ako postoji, inace PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE iz .env
export const pool = new pg.Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {}
);

export const query = (text, params) => pool.query(text, params);
