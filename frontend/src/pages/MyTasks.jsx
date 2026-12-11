// UR-06: clan pregledava svoje zadatke i mijenja status
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ErrorMsg from '../components/ErrorMsg.jsx';
import { PRIORITET, STATUS, formatDate } from '../labels.js';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/tasks/mine').then(setTasks).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function changeStatus(id, status) {
    setError('');
    try {
      await api(`/tasks/${id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (err) { setError(err.message); }
  }

  return (
    <section className="card">
      <h1>Moji zadaci</h1>
      <ErrorMsg error={error} />
      {tasks.length === 0 ? <p className="muted">Nemate dodijeljenih zadataka.</p> : (
        <table>
          <thead><tr><th>Zadatak</th><th>Projekt</th><th>Rok</th><th>Prioritet</th><th>Status</th></tr></thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className={t.status === 'ZAVRSENO' ? 'done' : ''}>
                <td><strong>{t.naslov}</strong>{t.opis && <div className="muted small">{t.opis}</div>}</td>
                <td><Link to={`/projekti/${t.projekt_id}`}>{t.projekt_naziv}</Link></td>
                <td>{formatDate(t.rok)}</td>
                <td><span className={`badge p-${t.prioritet}`}>{PRIORITET[t.prioritet]}</span></td>
                <td>
                  <select className={`status status-${t.status}`} value={t.status} onChange={(e) => changeStatus(t.id, e.target.value)}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
