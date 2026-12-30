// Cista validacija unosa - lako za jedinicno testiranje

export const PRIORITETI = ['NIZAK', 'SREDNJI', 'VISOK'];
export const STATUSI = ['NOVO', 'U_TIJEKU', 'ZAVRSENO'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATUM_RE = /^(?!0000)\d{4}-\d{2}-\d{2}$/;
// Najvece duljine - koliko primaju stupci u bazi (schema.sql)
const IME_MAX = 100;
const EMAIL_MAX = 255;
const NAZIV_MAX = 150;
const NASLOV_MAX = 200;

// Date.parse('2027-02-30') tiho vraca 2.3., zato datum vracamo u tekst i usporedujemo s unosom
function isRealDate(value) {
  if (typeof value !== 'string' || !DATUM_RE.test(value)) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function validateRegistration({ ime, email, lozinka } = {}) {
  const errors = [];
  if (typeof ime !== 'string' || ime.trim().length < 2) {
    errors.push('Ime mora imati barem 2 znaka.');
  } else if (ime.trim().length > IME_MAX) {
    errors.push(`Ime moze imati najvise ${IME_MAX} znakova.`);
  }
  if (typeof email !== 'string' || email.length > EMAIL_MAX || !EMAIL_RE.test(email)) errors.push('Neispravna e-mail adresa.');
  if (!lozinka || lozinka.length < 8) errors.push('Lozinka mora imati barem 8 znakova.');
  return errors;
}

export function validateProject({ naziv } = {}) {
  const errors = [];
  if (typeof naziv !== 'string' || naziv.trim().length < 2) {
    errors.push('Naziv projekta mora imati barem 2 znaka.');
  } else if (naziv.trim().length > NAZIV_MAX) {
    errors.push(`Naziv projekta moze imati najvise ${NAZIV_MAX} znakova.`);
  }
  return errors;
}

export function validateTask({ naslov, prioritet, rok } = {}) {
  const errors = [];
  if (typeof naslov !== 'string' || naslov.trim().length < 2) {
    errors.push('Naslov zadatka mora imati barem 2 znaka.');
  } else if (naslov.trim().length > NASLOV_MAX) {
    errors.push(`Naslov zadatka moze imati najvise ${NASLOV_MAX} znakova.`);
  }
  if (prioritet && !PRIORITETI.includes(prioritet)) errors.push('Neispravan prioritet.');
  if (rok && !isRealDate(rok)) errors.push('Rok mora biti postojeci datum (GGGG-MM-DD).');
  return errors;
}

export function isValidStatus(status) {
  return STATUSI.includes(status);
}
