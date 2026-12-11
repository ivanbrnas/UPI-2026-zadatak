// UR-02 moji projekti, UR-03 upravljanje projektom, UR-04 clanstvo, UR-05 dodjela zadatka
import { Router } from 'express';
import { pool, query } from '../db.js';
import { requireAuth, requireMember, requireOwner } from '../middleware/auth.js';
import { validateProject, validateTask } from '../utils/validation.js';

const router = Router();
router.use(requireAuth);

// --- Projekti ---------------------------------------------------------------

router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT p.id, p.naziv, p.opis, p.kreirano, c.uloga, v.ime AS vlasnik_ime,
            (SELECT count(*) FROM clanstvo c2 WHERE c2.projekt_id = p.id)::int AS broj_clanova
     FROM projekt p
     JOIN clanstvo c ON c.projekt_id = p.id AND c.korisnik_id = $1
     JOIN korisnik v ON v.id = p.vlasnik_id
     ORDER BY p.kreirano DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const errors = validateProject(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'INSERT INTO projekt (naziv, opis, vlasnik_id) VALUES ($1, $2, $3) RETURNING *',
      [req.body.naziv.trim(), req.body.opis || null, req.user.id]
    );
    await client.query(
      "INSERT INTO clanstvo (projekt_id, korisnik_id, uloga) VALUES ($1, $2, 'VLASNIK')",
      [rows[0].id, req.user.id]
    );
    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

router.get('/:id', requireMember, async (req, res) => {
  const { rows } = await query('SELECT * FROM projekt WHERE id = $1', [req.params.id]);
  res.json({ ...rows[0], uloga: req.uloga });
});

router.put('/:id', requireOwner, async (req, res) => {
  const errors = validateProject(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  const { rows } = await query(
    'UPDATE projekt SET naziv = $1, opis = $2 WHERE id = $3 RETURNING *',
    [req.body.naziv.trim(), req.body.opis || null, req.params.id]
  );
  res.json(rows[0]);
});

router.delete('/:id', requireOwner, async (req, res) => {
  await query('DELETE FROM projekt WHERE id = $1', [req.params.id]);
  res.status(204).end();
});

// --- Clanovi ----------------------------------------------------------------

router.get('/:id/members', requireMember, async (req, res) => {
  const { rows } = await query(
    `SELECT k.id, k.ime, k.email, c.uloga FROM clanstvo c
     JOIN korisnik k ON k.id = c.korisnik_id
     WHERE c.projekt_id = $1 ORDER BY c.uloga DESC, k.ime`,
    [req.params.id]
  );
  res.json(rows);
});

// Dodavanje clana po e-mailu (korisnik mora biti registriran)
router.post('/:id/members', requireOwner, async (req, res) => {
  const email = (req.body?.email || '').toLowerCase();
  const { rows } = await query('SELECT id, ime, email FROM korisnik WHERE email = $1', [email]);
  if (!rows[0]) return res.status(404).json({ error: 'Ne postoji korisnik s tim e-mailom.' });

  const inserted = await query(
    'INSERT INTO clanstvo (projekt_id, korisnik_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.params.id, rows[0].id]
  );
  if (!inserted.rowCount) return res.status(409).json({ error: 'Korisnik je vec clan projekta.' });
  res.status(201).json({ ...rows[0], uloga: 'CLAN' });
});

router.delete('/:id/members/:userId', requireOwner, async (req, res) => {
  const { rowCount } = await query(
    "DELETE FROM clanstvo WHERE projekt_id = $1 AND korisnik_id = $2 AND uloga <> 'VLASNIK'",
    [req.params.id, req.params.userId]
  );
  if (!rowCount) return res.status(400).json({ error: 'Clan ne postoji ili je vlasnik projekta.' });
  // Zadaci uklonjenog clana ostaju, ali bez izvrsitelja
  await query('UPDATE zadatak SET izvrsitelj_id = NULL WHERE projekt_id = $1 AND izvrsitelj_id = $2',
    [req.params.id, req.params.userId]);
  res.status(204).end();
});

// --- Zadaci na projektu -----------------------------------------------------

router.get('/:id/tasks', requireMember, async (req, res) => {
  const { rows } = await query(
    `SELECT z.*, k.ime AS izvrsitelj_ime FROM zadatak z
     LEFT JOIN korisnik k ON k.id = z.izvrsitelj_id
     WHERE z.projekt_id = $1 ORDER BY z.rok NULLS LAST, z.id`,
    [req.params.id]
  );
  res.json(rows);
});

// UR-05: vlasnik zadaje zadatak clanu s rokom i prioritetom
router.post('/:id/tasks', requireOwner, async (req, res) => {
  const errors = validateTask(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  const { naslov, opis, izvrsitelj_id, rok, prioritet } = req.body;
  if (izvrsitelj_id) {
    const m = await query('SELECT 1 FROM clanstvo WHERE projekt_id = $1 AND korisnik_id = $2',
      [req.params.id, izvrsitelj_id]);
    if (!m.rowCount) return res.status(400).json({ error: 'Izvrsitelj mora biti clan projekta.' });
  }
  const { rows } = await query(
    `INSERT INTO zadatak (projekt_id, naslov, opis, izvrsitelj_id, rok, prioritet, kreirao_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [req.params.id, naslov.trim(), opis || null, izvrsitelj_id || null, rok || null, prioritet || 'SREDNJI', req.user.id]
  );
  res.status(201).json(rows[0]);
});

export default router;
