import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import ErrorMsg from '../components/ErrorMsg.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [error, setError] = useState('');

  if (user) return <Navigate to="/projekti" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, lozinka);
      navigate('/projekti');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card narrow" onSubmit={onSubmit}>
      <h1>Prijava</h1>
      <ErrorMsg error={error} />
      <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Lozinka<input type="password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} required /></label>
      <button type="submit">Prijavi se</button>
      <p className="muted">
        Nemate racun? <Link to="/registracija">Registrirajte se</Link><br />
        <Link to="/zaboravljena-lozinka">Zaboravljena lozinka?</Link>
      </p>
    </form>
  );
}
