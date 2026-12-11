// UR-02 pregled mojih projekata, UR-03 kreiranje projekta
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ErrorMsg from '../components/ErrorMsg.jsx';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [naziv, setNaziv] = useState('');
  const [opis, setOpis] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/projects').then(setProjects).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/projects', { method: 'POST', body: { naziv, opis } });
      setNaziv('');
      setOpis('');
      load();
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="grid">
      <section className="card">
        <h1>Moji projekti</h1>
        <ErrorMsg error={error} />
        {projects.length === 0 && <p className="muted">Jos nemate projekata. Kreirajte prvi ili pricekajte da vas netko doda.</p>}
        <ul className="list">
          {projects.map((p) => (
            <li key={p.id}>
              <Link to={`/projekti/${p.id}`}><strong>{p.naziv}</strong></Link>
              <span className={`badge ${p.uloga === 'VLASNIK' ? 'owner' : ''}`}>{p.uloga === 'VLASNIK' ? 'Vlasnik' : 'Clan'}</span>
              <div className="muted small">Vlasnik: {p.vlasnik_ime} · Clanova: {p.broj_clanova}</div>
            </li>
          ))}
        </ul>
      </section>

      <form className="card" onSubmit={create}>
        <h2>Novi projekt</h2>
        <label>Naziv<input value={naziv} onChange={(e) => setNaziv(e.target.value)} required /></label>
        <label>Opis<textarea value={opis} onChange={(e) => setOpis(e.target.value)} rows={3} /></label>
        <button type="submit">Kreiraj projekt</button>
      </form>
    </div>
  );
}
