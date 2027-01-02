// UR-03 uredivanje/brisanje, UR-04 clanovi, UR-05 dodjela zadatka
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import ErrorMsg from '../components/ErrorMsg.jsx';
import { PRIORITET, STATUS, formatDate } from '../labels.js';

const emptyTask = { naslov: '', opis: '', izvrsitelj_id: '', rok: '', prioritet: 'SREDNJI' };

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ naziv: '', opis: '' });
  const [newMember, setNewMember] = useState('');
  const [task, setTask] = useState(emptyTask);
  const [editTaskId, setEditTaskId] = useState(null); // null = forma zadaje novi zadatak
  const [saved, setSaved] = useState(null); // zadnji spremljeni zadatak, za potvrdu
  const taskForm = useRef(null);

  const isOwner = project?.uloga === 'VLASNIK';

  async function load() {
    try {
      const [p, m, t] = await Promise.all([
        api(`/projects/${id}`),
        api(`/projects/${id}/members`),
        api(`/projects/${id}/tasks`),
      ]);
      setProject(p);
      setForm({ naziv: p.naziv, opis: p.opis || '' });
      setMembers(m);
      setTasks(t);
    } catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, [id]);

  const run = async (fn) => {
    setError('');
    setSaved(null);
    try { await fn(); await load(); } catch (err) { setError(err.message); }
  };

  const saveProject = (e) => { e.preventDefault(); run(async () => { await api(`/projects/${id}`, { method: 'PUT', body: form }); setEdit(false); }); };

  async function deleteProject() {
    if (!confirm('Obrisati projekt i sve njegove zadatke?')) return;
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      navigate('/projekti');
    } catch (err) { setError(err.message); }
  }

  const addMember = (e) => { e.preventDefault(); run(async () => { await api(`/projects/${id}/members`, { method: 'POST', body: { email: newMember } }); setNewMember(''); }); };
  const removeMember = (uid) => run(() => api(`/projects/${id}/members/${uid}`, { method: 'DELETE' }));

  const closeTaskForm = () => { setTask(emptyTask); setEditTaskId(null); };
  const startEditTask = (t) => {
    setSaved(null);
    setEditTaskId(t.id);
    setTask({ naslov: t.naslov, opis: t.opis || '', izvrsitelj_id: t.izvrsitelj_id ?? '', rok: t.rok || '', prioritet: t.prioritet });
    taskForm.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const saveTask = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { ...task, izvrsitelj_id: task.izvrsitelj_id ? Number(task.izvrsitelj_id) : null };
      const result = editTaskId
        ? await api(`/tasks/${editTaskId}`, { method: 'PUT', body })
        : await api(`/projects/${id}/tasks`, { method: 'POST', body });
      setSaved(result);
      closeTaskForm();
    });
  };
  const deleteTask = (tid) => run(async () => {
    await api(`/tasks/${tid}`, { method: 'DELETE' });
    if (tid === editTaskId) closeTaskForm();
  });
  const changeStatus = (tid, status) => run(() => api(`/tasks/${tid}/status`, { method: 'PATCH', body: { status } }));

  if (!project) return <div className="card"><ErrorMsg error={error} />{!error && 'Ucitavanje…'}</div>;

  return (
    <div className="stack">
      <section className="card">
        {edit ? (
          <form onSubmit={saveProject}>
            <label>Naziv<input value={form.naziv} onChange={(e) => setForm({ ...form, naziv: e.target.value })} required /></label>
            <label>Opis<textarea value={form.opis} onChange={(e) => setForm({ ...form, opis: e.target.value })} rows={3} /></label>
            <div className="row"><button type="submit">Spremi</button><button type="button" className="secondary" onClick={() => setEdit(false)}>Odustani</button></div>
          </form>
        ) : (
          <>
            <h1>{project.naziv}</h1>
            {project.opis && <p>{project.opis}</p>}
            {isOwner && (
              <div className="row">
                <button className="secondary" onClick={() => setEdit(true)}>Uredi projekt</button>
                <button className="danger" onClick={deleteProject}>Obrisi projekt</button>
              </div>
            )}
          </>
        )}
        <ErrorMsg error={error} />
      </section>

      <div className="grid">
        <section className="card">
          <h2>Zadaci</h2>
          {tasks.length === 0 && <p className="muted">Nema zadataka.</p>}
          <table>
            <thead><tr><th>Zadatak</th><th>Izvrsitelj</th><th>Rok</th><th>Prioritet</th><th>Status</th>{isOwner && <th />}</tr></thead>
            <tbody>
              {tasks.map((t) => {
                const canChange = isOwner || t.izvrsitelj_id === user.id;
                return (
                  <tr key={t.id} className={t.status === 'ZAVRSENO' ? 'done' : ''}>
                    <td><strong>{t.naslov}</strong>{t.opis && <div className="muted small">{t.opis}</div>}</td>
                    <td>{t.izvrsitelj_ime || <span className="muted">—</span>}</td>
                    <td>{formatDate(t.rok)}</td>
                    <td><span className={`badge p-${t.prioritet}`}>{PRIORITET[t.prioritet]}</span></td>
                    <td>
                      {canChange ? (
                        <select className={`status status-${t.status}`} value={t.status} onChange={(e) => changeStatus(t.id, e.target.value)}>
                          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      ) : <span className={`status status-${t.status}`}>{STATUS[t.status]}</span>}
                    </td>
                    {isOwner && (
                      <td>
                        <button className="link" onClick={() => startEditTask(t)}>Uredi</button>{' '}
                        <button className="link danger-text" onClick={() => deleteTask(t.id)}>Obrisi</button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {isOwner && (
            <form onSubmit={saveTask} className="subform" ref={taskForm}>
              <h3>{editTaskId ? 'Uredi zadatak' : 'Zadaj novi zadatak'}</h3>
              {saved && (
                <div className="ok" role="status">
                  Zadatak je spremljen: {saved.naslov} · Izvrsitelj: {members.find((m) => m.id === saved.izvrsitelj_id)?.ime || 'nije dodijeljen'} · Rok: {formatDate(saved.rok)} · Prioritet: {PRIORITET[saved.prioritet]} · Status: {STATUS[saved.status]}
                </div>
              )}
              <label>Naslov<input maxLength={200} value={task.naslov} onChange={(e) => setTask({ ...task, naslov: e.target.value })} required /></label>
              <label>Opis<textarea value={task.opis} onChange={(e) => setTask({ ...task, opis: e.target.value })} rows={2} /></label>
              <div className="row">
                <label>Izvrsitelj
                  <select value={task.izvrsitelj_id} onChange={(e) => setTask({ ...task, izvrsitelj_id: e.target.value })}>
                    <option value="">— nije dodijeljen —</option>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.ime}</option>)}
                  </select>
                </label>
                <label>Rok<input type="date" value={task.rok} onChange={(e) => setTask({ ...task, rok: e.target.value })} /></label>
                <label>Prioritet
                  <select value={task.prioritet} onChange={(e) => setTask({ ...task, prioritet: e.target.value })}>
                    {Object.entries(PRIORITET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
              </div>
              <div className="row">
                <button type="submit">{editTaskId ? 'Spremi izmjene' : 'Dodijeli zadatak'}</button>
                {editTaskId && <button type="button" className="secondary" onClick={closeTaskForm}>Odustani</button>}
              </div>
            </form>
          )}
        </section>

        <section className="card">
          <h2>Clanovi</h2>
          <ul className="list">
            {members.map((m) => (
              <li key={m.id}>
                {m.ime} <span className="muted small">{m.email}</span>
                {m.uloga === 'VLASNIK'
                  ? <span className="badge owner">Vlasnik</span>
                  : isOwner && <button className="link danger-text" onClick={() => removeMember(m.id)}>Ukloni</button>}
              </li>
            ))}
          </ul>
          {isOwner && (
            <form onSubmit={addMember} className="subform">
              <label>Dodaj clana (e-mail registriranog korisnika)
                <input type="email" value={newMember} onChange={(e) => setNewMember(e.target.value)} required />
              </label>
              <button type="submit">Dodaj</button>
            </form>
          )}
        </section>
      </div>

      <section className="card placeholder">
        <h2>Datoteke, poruke i obavijesti</h2>
        <p className="muted">Dolazi u Sprintu 2 (UR-07, UR-08, UR-09).</p>
      </section>
    </div>
  );
}
