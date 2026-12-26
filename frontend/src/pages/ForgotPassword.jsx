import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ErrorMsg from '../components/ErrorMsg.jsx';

// Za sada: token se ispisuje u konzolu backenda (dok ne dodamo slanje e-maila)
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [token, setTokenValue] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function request(e) {
    e.preventDefault();
    setError('');
    try {
      const d = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setMsg(d.message);
    } catch (err) { setError(err.message); }
  }

  async function reset(e) {
    e.preventDefault();
    setError('');
    try {
      const d = await api('/auth/reset-password', { method: 'POST', body: { token, lozinka } });
      setMsg(d.message);
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="card narrow">
      <h1>Oporavak lozinke</h1>
      <ErrorMsg error={error} />
      {msg && <div className="ok">{msg}</div>}
      <form onSubmit={request}>
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <button type="submit">Posalji upute</button>
      </form>
      <hr />
      <form onSubmit={reset}>
        <label>Token za oporavak<input value={token} onChange={(e) => setTokenValue(e.target.value)} required /></label>
        <label>Nova lozinka<input type="password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} minLength={8} required /></label>
        <button type="submit">Postavi novu lozinku</button>
      </form>
      <p className="muted"><Link to="/prijava">Natrag na prijavu</Link></p>
    </div>
  );
}
