import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import MyTasks from './pages/MyTasks.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Ucitavanje…</p>;
  return user ? children : <Navigate to="/prijava" replace />;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <InstallPrompt />
      <header className="topbar">
        <span className="brand">Upravljanje zadacima</span>
        {user && (
          <nav>
            <NavLink to="/projekti">Projekti</NavLink>
            <NavLink to="/moji-zadaci">Moji zadaci</NavLink>
            <span className="muted">{user.ime}</span>
            <button className="link" onClick={logout}>Odjava</button>
          </nav>
        )}
      </header>
      <main>
        <Routes>
          <Route path="/prijava" element={<Login />} />
          <Route path="/registracija" element={<Register />} />
          <Route path="/zaboravljena-lozinka" element={<ForgotPassword />} />
          <Route path="/projekti" element={<Protected><Projects /></Protected>} />
          <Route path="/projekti/:id" element={<Protected><ProjectDetail /></Protected>} />
          <Route path="/moji-zadaci" element={<Protected><MyTasks /></Protected>} />
          <Route path="*" element={<Navigate to={user ? '/projekti' : '/prijava'} replace />} />
        </Routes>
      </main>
    </>
  );
}
