import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import ErrorMsg from '../components/ErrorMsg.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ime: '', email: '', lozinka: '' });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register(form.ime, form.email, form.lozinka);
      navigate('/projekti');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card narrow" onSubmit={onSubmit}>
      <h1>Registracija</h1>
      <ErrorMsg error={error} />
      <label>Ime i prezime<input value={form.ime} onChange={set('ime')} required /></label>
      <label>E-mail<input type="email" value={form.email} onChange={set('email')} required /></label>
      <label>Lozinka (min. 8 znakova)<input type="password" value={form.lozinka} onChange={set('lozinka')} minLength={8} required /></label>
      <button type="submit">Otvori racun</button>
      <p className="muted">Vec imate racun? <Link to="/prijava">Prijavite se</Link></p>
    </form>
  );
}
