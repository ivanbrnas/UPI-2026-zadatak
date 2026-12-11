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

test('projekt: naziv je obavezan', () => {
  assert.equal(validateProject({ naziv: '' }).length, 1);
});

test('zadatak: neispravan prioritet', () => {
  assert.ok(validateTask({ naslov: 'Forma', prioritet: 'HITNO' }).length > 0);
});

test('status: dozvoljene vrijednosti', () => {
  assert.ok(isValidStatus('U_TIJEKU'));
  assert.ok(!isValidStatus('GOTOVO'));
});
