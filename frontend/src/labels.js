export const PRIORITET = { NIZAK: 'Nizak', SREDNJI: 'Srednji', VISOK: 'Visok' };
export const STATUS = { NOVO: 'Novo', U_TIJEKU: 'U tijeku', ZAVRSENO: 'Zavrseno' };

export function formatDate(d) {
  if (!d) return '—';
  const [y, m, day] = String(d).slice(0, 10).split('-');
  return `${day}.${m}.${y}.`;
}
