// UR-01: registracija, prijava, odjava, oporavak lozinke
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRegistration } from '../utils/validation.js';

const router = Router();

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, ime: user.ime }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', async (req, res) => {
  const errors = validateRegistration(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  const { ime, email, lozinka } = req.body;
  const exists = await query('SELECT 1 FROM korisnik WHERE email = $1', [email.toLowerCase()]);
  if (exists.rowCount) return res.status(409).json({ error: 'Korisnik s tim e-mailom vec postoji.' });

  const hash = await bcrypt.hash(lozinka, 10);
  const { rows } = await query(
    'INSERT INTO korisnik (ime, email, lozinka_hash) VALUES ($1, $2, $3) RETURNING id, ime, email',
    [ime.trim(), email.toLowerCase(), hash]
  );
  res.status(201).json({ user: rows[0], token: signToken(rows[0]) });
});

router.post('/login', async (req, res) => {
  const { email, lozinka } = req.body || {};
  if (!email || !lozinka) return res.status(400).json({ error: 'Unesite e-mail i lozinku.' });

  const { rows } = await query('SELECT * FROM korisnik WHERE email = $1', [email.toLowerCase()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(lozinka, user.lozinka_hash))) {
    return res.status(401).json({ error: 'Pogresan e-mail ili lozinka.' });
  }
  const safe = { id: user.id, ime: user.ime, email: user.email };
  res.json({ user: safe, token: signToken(safe) });
});

// JWT je bez stanja - odjava se radi na klijentu brisanjem tokena.
router.post('/logout', requireAuth, (req, res) => res.json({ ok: true }));

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

// Oporavak lozinke - za sada se token ispisuje u konzolu (TODO: slanje e-maila)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  const token = crypto.randomBytes(24).toString('hex');
  const { rowCount } = await query(
    "UPDATE korisnik SET reset_token = $1, reset_istjece = now() + interval '1 hour' WHERE email = $2",
    [token, (email || '').toLowerCase()]
  );
  if (rowCount) console.log(`[oporavak lozinke] ${email}: token = ${token}`);
  // Isti odgovor bez obzira postoji li korisnik (ne otkrivamo postojanje racuna)
  res.json({ message: 'Ako racun postoji, poslane su upute za oporavak lozinke.' });
});

router.post('/reset-password', async (req, res) => {
  const { token, lozinka } = req.body || {};
  if (!token || !lozinka || lozinka.length < 8) {
    return res.status(400).json({ error: 'Potrebni su token i nova lozinka (min. 8 znakova).' });
  }
  const hash = await bcrypt.hash(lozinka, 10);
  const { rowCount } = await query(
    `UPDATE korisnik SET lozinka_hash = $1, reset_token = NULL, reset_istjece = NULL
     WHERE reset_token = $2 AND reset_istjece > now()`,
    [hash, token]
  );
  if (!rowCount) return res.status(400).json({ error: 'Token je neispravan ili je istekao.' });
  res.json({ message: 'Lozinka je promijenjena.' });
});

export default router;
