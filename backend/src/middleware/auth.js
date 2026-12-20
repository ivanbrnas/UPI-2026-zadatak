import jwt from 'jsonwebtoken';
import { query } from '../db.js';

// Provjerava JWT iz zaglavlja Authorization: Bearer <token>
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Niste prijavljeni.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email, ime: payload.ime };
    next();
  } catch {
    return res.status(401).json({ error: 'Sesija je istekla. Prijavite se ponovno.' });
  }
}

// Vraca ulogu korisnika na projektu ('VLASNIK' | 'CLAN') ili null
export async function getRole(projektId, korisnikId) {
  const { rows } = await query(
    'SELECT uloga FROM clanstvo WHERE projekt_id = $1 AND korisnik_id = $2',
    [projektId, korisnikId]
  );
  return rows[0]?.uloga ?? null;
}

// Middleware: korisnik mora biti clan projekta (:id u ruti)
export async function requireMember(req, res, next) {
  const uloga = await getRole(req.params.id, req.user.id);
  if (!uloga) return res.status(403).json({ error: 'Niste clan ovog projekta.' });
  req.uloga = uloga;
  next();
}

// Middleware: korisnik mora biti vlasnik projekta (:id u ruti)
export async function requireOwner(req, res, next) {
  const uloga = await getRole(req.params.id, req.user.id);
  if (uloga !== 'VLASNIK') return res.status(403).json({ error: 'Samo vlasnik projekta moze ovo napraviti.' });
  req.uloga = uloga;
  next();
}
