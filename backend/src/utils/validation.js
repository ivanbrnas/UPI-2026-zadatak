// Cista validacija unosa - lako za jedinicno testiranje

export const PRIORITETI = ['NIZAK', 'SREDNJI', 'VISOK'];
export const STATUSI = ['NOVO', 'U_TIJEKU', 'ZAVRSENO'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration({ ime, email, lozinka } = {}) {
  const errors = [];
  if (!ime || ime.trim().length < 2) errors.push('Ime mora imati barem 2 znaka.');
  if (!email || !EMAIL_RE.test(email)) errors.push('Neispravna e-mail adresa.');
  if (!lozinka || lozinka.length < 8) errors.push('Lozinka mora imati barem 8 znakova.');
  return errors;
}

export function validateProject({ naziv } = {}) {
  const errors = [];
  if (!naziv || naziv.trim().length < 2) errors.push('Naziv projekta mora imati barem 2 znaka.');
  return errors;
}

export function validateTask({ naslov, prioritet, rok } = {}) {
  const errors = [];
  if (!naslov || naslov.trim().length < 2) errors.push('Naslov zadatka mora imati barem 2 znaka.');
  if (prioritet && !PRIORITETI.includes(prioritet)) errors.push('Neispravan prioritet.');
  if (rok && Number.isNaN(Date.parse(rok))) errors.push('Neispravan rok.');
  return errors;
}

export function isValidStatus(status) {
  return STATUSI.includes(status);
}
