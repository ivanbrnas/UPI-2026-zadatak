import { useEffect, useState } from 'react';

// Preglednik javlja da se aplikacija moze instalirati (Chrome/Edge). Dogadaj zna stici
// prije nego se React ucita, pa ga hvatamo odmah pri ucitavanju modula.
let deferred = null;
const listeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    listeners.forEach((fn) => fn());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((fn) => fn(true));
  });
}

const DISMISS_KEY = 'uz_install_dismissed';
const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

function Instructions() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) {
    return <p>U Safariju dodirni <b>Dijeli</b> pa <b>Dodaj na početni zaslon</b>.</p>;
  }
  if (/Android/.test(ua)) {
    if (!window.isSecureContext) {
      return (
        <ol>
          <li>U Chromeu otvori <code>chrome://flags/#unsafely-treat-insecure-origin-as-secure</code></li>
          <li>Upiši <code>{window.location.origin}</code>, postavi na <b>Enabled</b> i dodirni <b>Relaunch</b>.</li>
          <li>Vrati se ovdje i dodirni <b>Instaliraj aplikaciju</b>.</li>
        </ol>
      );
    }
    return <p>Dodirni izbornik <b>⋮</b> pa <b>Dodaj na početni zaslon</b> &gt; <b>Instaliraj</b>.</p>;
  }
  return (
    <p>
      Klikni ikonu <b>Instaliraj</b> desno u adresnoj traci, ili izbornik <b>⋯</b> &gt; <b>Aplikacije</b> &gt;{' '}
      <b>Instaliraj ovu stranicu kao aplikaciju</b>.
    </p>
  );
}

export default function InstallPrompt() {
  const [canInstall, setCanInstall] = useState(!!deferred);
  const [hidden, setHidden] = useState(() => isStandalone() || sessionStorage.getItem(DISMISS_KEY) === '1');
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const fn = (installed) => (installed ? setHidden(true) : setCanInstall(!!deferred));
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);

  if (hidden) return null;

  const close = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setHidden(true);
  };

  const install = async () => {
    if (!deferred) return setShowHelp(true);
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    setCanInstall(false);
    if (outcome === 'accepted') setHidden(true);
  };

  return (
    <div className="install-overlay" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div className="install-card">
        <img src="/ikone/ikona-192.png" alt="" width="88" height="88" />
        <h2 id="install-title">Instaliraj aplikaciju</h2>
        <p className="muted">
          Upravljanje zadacima radi kao prava aplikacija: svoja ikona, vlastiti prozor i brže otvaranje.
        </p>
        <button className="install-btn" onClick={install}>⬇ Instaliraj aplikaciju</button>
        {(showHelp || !canInstall) && (
          <div className="install-help">
            {!canInstall && <p className="muted">Ako gumb ne otvori instalaciju:</p>}
            <Instructions />
          </div>
        )}
        <button className="link install-skip" onClick={close}>Nastavi u pregledniku</button>
      </div>
    </div>
  );
}
