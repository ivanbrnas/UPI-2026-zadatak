// Jedinicni testovi - pokretanje: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration, validateProject, validateTask, isValidStatus } from '../src/utils/validation.js';

test('registracija: ispravni podaci prolaze', () => {
  assert.deepEqual(validateRegistration({ ime: 'Ana', email: 'ana@test.hr', lozinka: 'tajna1234' }), []);
});

test('registracija: kratka lozinka i los e-mail', () => {
  const e = validateRegistration({ ime: 'Ana', email: 'ana', lozinka: '123' });
  assert.equal(e.length, 2);
});

test('registracija: predugo ime i predug e-mail', () => {
  const korisnik = { ime: 'Ana', email: 'ana@test.hr', lozinka: 'tajna1234' };
  assert.deepEqual(validateRegistration({ ...korisnik, ime: 'x'.repeat(100) }), []);
  assert.deepEqual(validateRegistration({ ...korisnik, ime: 'x'.repeat(101) }), ['Ime moze imati najvise 100 znakova.']);
  assert.deepEqual(validateRegistration({ ...korisnik, email: `${'x'.repeat(248)}@test.hr` }), ['Neispravna e-mail adresa.']);
});

test('projekt: naziv je obavezan', () => {
  assert.equal(validateProject({ naziv: '' }).length, 1);
});

test('projekt: naziv moze imati najvise 150 znakova', () => {
  assert.deepEqual(validateProject({ naziv: 'x'.repeat(150) }), []);
  assert.deepEqual(validateProject({ naziv: 'x'.repeat(151) }), ['Naziv projekta moze imati najvise 150 znakova.']);
});

// Ispravan zadatak - svaki test ispod kvari samo jedno polje
const zadatak = { naslov: 'Forma', prioritet: 'VISOK', rok: '2027-01-20' };

test('zadatak: ispravni podaci prolaze', () => {
  assert.deepEqual(validateTask(zadatak), []);
});

test('zadatak: naslov je obavezan i mora biti tekst', () => {
  for (const naslov of [undefined, null, '', '   ', 'A', 12345]) {
    assert.deepEqual(validateTask({ ...zadatak, naslov }), ['Naslov zadatka mora imati barem 2 znaka.']);
  }
});

test('zadatak: naslov moze imati najvise 200 znakova', () => {
  assert.deepEqual(validateTask({ ...zadatak, naslov: 'x'.repeat(200) }), []);
  assert.deepEqual(validateTask({ ...zadatak, naslov: 'x'.repeat(201) }), ['Naslov zadatka moze imati najvise 200 znakova.']);
});

test('zadatak: rok nije obavezan', () => {
  for (const rok of [undefined, null, '']) assert.deepEqual(validateTask({ ...zadatak, rok }), []);
});

test('zadatak: 29. 2. prolazi samo u prijestupnoj godini', () => {
  assert.deepEqual(validateTask({ ...zadatak, rok: '2028-02-29' }), []);
  assert.equal(validateTask({ ...zadatak, rok: '2027-02-29' }).length, 1);
});

test('zadatak: nepostojeci ili krivo zapisan rok se odbija', () => {
  for (const rok of ['2027-02-30', '2027-04-31', '2027-13-01', '0000-01-01', '2027', '20.1.2027.', 'sutra', 2027]) {
    assert.deepEqual(validateTask({ ...zadatak, rok }), ['Rok mora biti postojeci datum (GGGG-MM-DD).'], `rok: ${rok}`);
  }
});

test('zadatak: prioritet mora biti s popisa', () => {
  for (const prioritet of ['NIZAK', 'SREDNJI', 'VISOK']) assert.deepEqual(validateTask({ ...zadatak, prioritet }), []);
  assert.deepEqual(validateTask({ ...zadatak, prioritet: 'HITNO' }), ['Neispravan prioritet.']);
});

test('status: dozvoljene vrijednosti', () => {
  assert.ok(isValidStatus('U_TIJEKU'));
  assert.ok(!isValidStatus('GOTOVO'));
});
