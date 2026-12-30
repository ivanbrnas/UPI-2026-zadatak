// Jedinicni testovi za prijavu i prava vlasnika - baza je zamijenjena laznim odgovorom
import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { pool } from '../src/db.js';
import { requireAuth, getRole, requireMember, requireOwner } from '../src/middleware/auth.js';

const TAJNA = 'tajna-samo-za-test';
const ana = { id: 1, email: 'ana@test.hr', ime: 'Ana' };

let uloge; // redci koje "baza" vraca iz tablice clanstvo
let upit; // lazni pool.query, pamti s cime je pozvan

beforeEach(() => {
  process.env.JWT_SECRET = TAJNA;
  uloge = [];
  upit = mock.method(pool, 'query', async () => ({ rows: uloge }));
});
afterEach(() => mock.restoreAll());

// Pokrece middleware i vraca sto se dogodilo: status, poruka i je li pozvan next()
async function pokreni(middleware, req) {
  const ishod = { status: null, body: null, next: 0 };
  const res = {
    status(kod) { ishod.status = kod; return res; },
    json(body) { ishod.body = body; return res; },
  };
  await middleware(req, res, () => { ishod.next += 1; });
  return ishod;
}

const zahtjevSTokenom = (token) => ({ headers: { authorization: `Bearer ${token}` } });
const zahtjevZaProjekt = () => ({ params: { id: '7' }, user: { ...ana } });

function ocekujOdbijeno(ishod, status, error) {
  assert.deepEqual(ishod, { status, body: { error }, next: 0 });
}
function ocekujPropusteno(ishod) {
  assert.deepEqual(ishod, { status: null, body: null, next: 1 });
}

// --- requireAuth ------------------------------------------------------------

test('prijava: bez ispravnog zaglavlja vraca 401', async () => {
  const token = jwt.sign(ana, TAJNA);
  for (const headers of [{}, { authorization: '' }, { authorization: 'Bearer ' }, { authorization: token }, { authorization: `Basic ${token}` }]) {
    const req = { headers };
    ocekujOdbijeno(await pokreni(requireAuth, req), 401, 'Niste prijavljeni.');
    assert.equal(req.user, undefined);
  }
});

test('prijava: ispravan token propusta i postavlja korisnika', async () => {
  const req = zahtjevSTokenom(jwt.sign(ana, TAJNA, { expiresIn: '1h' }));
  ocekujPropusteno(await pokreni(requireAuth, req));
  assert.deepEqual(req.user, ana);
});

test('prijava: istekao, krivotvoren ili neispravan token vraca 401', async () => {
  const tokeni = [
    jwt.sign(ana, TAJNA, { expiresIn: -10 }),
    jwt.sign(ana, 'neka-druga-tajna'),
    'nije-token',
  ];
  for (const token of tokeni) {
    const req = zahtjevSTokenom(token);
    ocekujOdbijeno(await pokreni(requireAuth, req), 401, 'Sesija je istekla. Prijavite se ponovno.');
    assert.equal(req.user, undefined);
  }
});

// --- getRole ----------------------------------------------------------------

test('uloga: vraca ulogu iz clanstva za trazeni projekt i korisnika', async () => {
  for (const uloga of ['VLASNIK', 'CLAN']) {
    uloge = [{ uloga }];
    assert.equal(await getRole(7, 1), uloga);
  }
  assert.deepEqual(upit.mock.calls[0].arguments[1], [7, 1]);
});

test('uloga: null ako korisnik nije na projektu', async () => {
  assert.equal(await getRole(7, 1), null);
});

// --- requireMember ----------------------------------------------------------

test('clan: vlasnik i clan prolaze', async () => {
  for (const uloga of ['VLASNIK', 'CLAN']) {
    uloge = [{ uloga }];
    const req = zahtjevZaProjekt();
    ocekujPropusteno(await pokreni(requireMember, req));
    assert.equal(req.uloga, uloga);
  }
  // Provjerava se bas projekt iz rute i prijavljeni korisnik
  assert.deepEqual(upit.mock.calls[0].arguments[1], ['7', 1]);
});

test('clan: korisnik izvan projekta dobiva 403', async () => {
  ocekujOdbijeno(await pokreni(requireMember, zahtjevZaProjekt()), 403, 'Niste clan ovog projekta.');
});

// --- requireOwner -----------------------------------------------------------

test('vlasnik: vlasnik prolazi', async () => {
  uloge = [{ uloga: 'VLASNIK' }];
  const req = zahtjevZaProjekt();
  ocekujPropusteno(await pokreni(requireOwner, req));
  assert.equal(req.uloga, 'VLASNIK');
  assert.deepEqual(upit.mock.calls[0].arguments[1], ['7', 1]);
});

test('vlasnik: obican clan i korisnik izvan projekta dobivaju 403', async () => {
  for (const redci of [[{ uloga: 'CLAN' }], []]) {
    uloge = redci;
    ocekujOdbijeno(await pokreni(requireOwner, zahtjevZaProjekt()), 403, 'Samo vlasnik projekta moze ovo napraviti.');
  }
});

test('prava: greska baze ne propusta korisnika', async () => {
  upit.mock.mockImplementation(async () => { throw new Error('baza ne radi'); });
  for (const middleware of [requireMember, requireOwner]) {
    let pusten = false;
    await assert.rejects(middleware(zahtjevZaProjekt(), {}, () => { pusten = true; }), /baza ne radi/);
    assert.equal(pusten, false);
  }
});
