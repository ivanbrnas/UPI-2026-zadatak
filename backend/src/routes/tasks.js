// UR-06: clan pregledava svoje zadatke i mijenja status
// (prema cilju Sprinta 1: "pronaci svoj zadatak i spremiti novi status")
import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, getRole } from '../middleware/auth.js';
import { isValidStatus, validateTask } from '../utils/validation.js';

const router = Router();
router.use(requireAuth);

router.get('/mine', async (req, res) => {
  const { rows } = await query(
    `SELECT z.*, p.naziv AS projekt_naziv FROM zadatak z
     JOIN projekt p ON p.id = z.projekt_id
     WHERE z.izvrsitelj_id = $1
     ORDER BY (z.status = 'ZAVRSENO'), z.rok NULLS LAST`,
    [req.user.id]
  );
  res.json(rows);
});

// Promjena statusa - samo izvrsitelj zadatka (ili vlasnik projekta)
router.patch('/:taskId/status', async (req, res) => {
  const { status } = req.body || {};
  if (!isValidStatus(status)) return res.status(400).json({ error: 'Neispravan status.' });

  const { rows } = await query('SELECT * FROM zadatak WHERE id = $1', [req.params.taskId]);
  const z = rows[0];
  if (!z) return res.status(404).json({ error: 'Zadatak ne postoji.' });

  const uloga = await getRole(z.projekt_id, req.user.id);
  if (z.izvrsitelj_id !== req.user.id && uloga !== 'VLASNIK') {
    return res.status(403).json({ error: 'Mozete mijenjati samo status svojih zadataka.' });
  }
  const upd = await query(
    'UPDATE zadatak SET status = $1, azurirano = now() WHERE id = $2 RETURNING *',
    [status, z.id]
  );
  res.json(upd.rows[0]);
});

// Uredivanje / brisanje zadatka - samo vlasnik projekta
router.put('/:taskId', async (req, res) => {
  const errors = validateTask(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  const { rows } = await query('SELECT projekt_id FROM zadatak WHERE id = $1', [req.params.taskId]);
  if (!rows[0]) return res.status(404).json({ error: 'Zadatak ne postoji.' });
  if ((await getRole(rows[0].projekt_id, req.user.id)) !== 'VLASNIK') {
    return res.status(403).json({ error: 'Samo vlasnik projekta moze uredivati zadatke.' });
  }
  const { naslov, opis, izvrsitelj_id, rok, prioritet } = req.body;
  if (izvrsitelj_id && !(await getRole(rows[0].projekt_id, izvrsitelj_id))) {
    return res.status(400).json({ error: 'Izvrsitelj mora biti clan projekta.' });
  }
  const upd = await query(
    `UPDATE zadatak SET naslov = $1, opis = $2, izvrsitelj_id = $3, rok = $4, prioritet = $5, azurirano = now()
     WHERE id = $6 RETURNING *`,
    [naslov.trim(), opis || null, izvrsitelj_id || null, rok || null, prioritet || 'SREDNJI', req.params.taskId]
  );
  res.json(upd.rows[0]);
});

router.delete('/:taskId', async (req, res) => {
  const { rows } = await query('SELECT projekt_id FROM zadatak WHERE id = $1', [req.params.taskId]);
  if (!rows[0]) return res.status(404).json({ error: 'Zadatak ne postoji.' });
  if ((await getRole(rows[0].projekt_id, req.user.id)) !== 'VLASNIK') {
    return res.status(403).json({ error: 'Samo vlasnik projekta moze brisati zadatke.' });
  }
  await query('DELETE FROM zadatak WHERE id = $1', [req.params.taskId]);
  res.status(204).end();
});

export default router;
