import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ClimbForm from './components/ClimbForm.jsx';
import ClimbHistory from './components/ClimbHistory.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import Achievements from './components/Achievements.jsx';
import DataTransfer from './components/DataTransfer.jsx';
import AuthPanel from './components/AuthPanel.jsx';
import SocialPanel from './components/SocialPanel.jsx';
import { getStats } from './utils/scoring.js';
import { getAchievements } from './data/achievements.js';
import { appendImportedClimbs, createClimb, deleteClimb, listClimbs, updateClimb } from './services/climbsApi.js';
import { hasSupabaseConfig, supabase } from './services/supabaseClient.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [climbs, setClimbs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [lastClimb, setLastClimb] = useState(null);
  const [notice, setNotice] = useState('');
  const [newBadges, setNewBadges] = useState([]);

  const stats = useMemo(() => getStats(climbs), [climbs]);
  const achievements = useMemo(() => getAchievements(climbs, stats.totalXP), [climbs, stats.totalXP]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setNotice(`Błąd sesji: ${error.message}`);
      setUser(data?.session?.user ?? null);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setAuthReady(true);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const refresh = useCallback(async () => {
    if (!user || busyRef.current) return;
    try {
      const rows = await listClimbs(user.id);
      setClimbs(rows);
    } catch (error) {
      setNotice(`Nie można pobrać historii z bazy: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    setClimbs([]); // przy zmianie użytkownika nie pokazujemy cudzej historii
    setLastClimb(null);
    setNewBadges([]);
    setNotice('');
    setLoading(Boolean(user));
    if (!user) return;
    let active = true;
    async function initialLoad() {
      try {
        const rows = await listClimbs(user.id);
        if (active) setClimbs(rows);
      } catch (error) {
        if (active) setNotice(`Błąd wczytywania z Supabase: ${error.message}`);
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialLoad();
    return () => { active = false; };
  }, [user?.id]);

  // Odświeżamy dane po powrocie do karty (np. po pracy na drugim komputerze).
  useEffect(() => {
    if (!user) return;
    function onFocus() { void refresh(); }
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user?.id, refresh]);

  async function mutate(task) {
    if (busyRef.current || !user) return false;
    busyRef.current = true;
    setBusy(true);
    try {
      await task();
      return true;
    } catch (error) {
      setNotice(`Nie zapisano zmiany w bazie: ${error.message}`);
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function informAboutBadges(next) {
    const unlockedBefore = new Set(achievements.filter(a => a.achieved).map(a => a.id));
    const nextAchievements = getAchievements(next, getStats(next).totalXP);
    setNewBadges(nextAchievements.filter(a => a.achieved && !unlockedBefore.has(a.id)).map(a => a.name));
  }

  async function addClimb(form) {
    return mutate(async () => {
      const climb = await createClimb(user.id, form);
      const next = [...climbs, climb];
      informAboutBadges(next);
      setClimbs(next);
      setLastClimb(climb);
      setNotice(`Dodano „${climb.nazwa}” — +${climb.xp} XP. Zapisano w chmurze.`);
    });
  }

  async function editClimb(id, form) {
    if (!climbs.some(c => c.id === id)) return false;
    return mutate(async () => {
      const updated = await updateClimb(user.id, id, form);
      const next = climbs.map(c => c.id === id ? updated : c);
      informAboutBadges(next);
      setClimbs(next);
      if (lastClimb?.id === id) setLastClimb(updated);
      setNotice(`Zmieniono „${updated.nazwa}”. Nowa punktacja: ${updated.xp} XP.`);
    });
  }

  async function removeClimb(id) {
    const climb = climbs.find(c => c.id === id);
    if (!climb) return false;
    if (!window.confirm(`Usunąć „${climb.nazwa}” (${climb.trudnosc} • ${climb.styl}, ${climb.xp} XP)?`)) return false;
    return mutate(async () => {
      await deleteClimb(user.id, id);
      setClimbs(climbs.filter(c => c.id !== id));
      setNewBadges([]);
      if (lastClimb?.id === id) setLastClimb(null);
      setNotice(`Usunięto „${climb.nazwa}” z bazy. XP, poziom i odznaki zostały przeliczone.`);
    });
  }

  async function importClimbs(entries) {
    return mutate(async () => {
      const count = await appendImportedClimbs(user.id, entries);
      const next = await listClimbs(user.id);
      setClimbs(next);
      setLastClimb(null);
      setNewBadges([]);
      setNotice(`Dodano ${count} przejść do chmury. Pozostałe wpisy zachowano.`);
    });
  }

  async function signOut() {
    if (busy) return;
    const { error } = await supabase.auth.signOut();
    if (error) setNotice(`Nie można się wylogować: ${error.message}`);
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#start" aria-label="Climbing XP — strona główna">
            <span className="brand-mark" aria-hidden="true">▲</span>
            <span>CLIMBING<span className="brand-accent">XP</span></span>
          </a>
          {user ? (
            <div className="account-bar">
              <span title={user.email}>{user.email}</span>
              <button type="button" className="btn btn-small btn-secondary" onClick={signOut} disabled={busy}>Wyloguj</button>
            </div>
          ) : <span className="header-tag">DZIENNIK WSPINACZKOWY</span>}
        </div>
      </header>

      <main className="container" id="start">
        <div className="hero">
          <div>
            <div className="hero-kicker"><span className="kicker-dot" /> TWOJA DROGA NA SZCZYT</div>
            <h1>Każde przejście <span>ma znaczenie.</span></h1>
            <p>Zapisuj drogi, zdobywaj XP, obserwuj znajomych i odblokowuj osiągnięcia.</p>
          </div>
          <div className="hero-decoration" aria-hidden="true">⛰</div>
        </div>

        {!hasSupabaseConfig ? (
          <section className="panel setup-panel">
            <h2>Najpierw połącz Supabase</h2>
            <p>W projekcie brakuje konfiguracji bazy danych. Utwórz plik <code>.env.local</code>, wpisz adres projektu i jego <strong>publishable key</strong>, a następnie uruchom ponownie Vite.</p>
            <p>Wykonaj też skrypt <code>supabase/schema.sql</code> w Supabase SQL Editor. Szczegóły: <code>README.md</code>.</p>
          </section>
        ) : !authReady ? (
          <p className="loading-state" role="status">Sprawdzam sesję…</p>
        ) : !user ? (
          <AuthPanel />
        ) : loading ? (
          <p className="loading-state" role="status">Pobieram Twoje przejścia z bazy danych…</p>
        ) : (
          <>
            <StatsPanel stats={stats} />
            <div className="cloud-toolbar">
              <span>☁ Historia zapisywana w Supabase</span>
              <button type="button" className="btn btn-secondary btn-small" onClick={() => void refresh()} disabled={busy}>↻ Odśwież historię</button>
            </div>
            {(notice || newBadges.length > 0) && (
              <div className="notification" role="status" aria-live="polite">
                {notice && <span>{notice}</span>}
                {newBadges.length > 0 && <strong>🏅 Nowe odznaki: {newBadges.join(', ')}</strong>}
                <button type="button" className="notification-close" aria-label="Zamknij komunikat"
                  onClick={() => { setNotice(''); setNewBadges([]); }}>×</button>
              </div>
            )}
            {lastClimb && (
              <div className="last-climb" aria-label="Ostatnio dodane lub edytowane przejście">
                <span>OSTATNIE PRZEJŚCIE</span>
                <strong>{lastClimb.nazwa}</strong>
                <small>{lastClimb.trudnosc} • {lastClimb.styl}</small>
                <b>+{lastClimb.xp} XP</b>
              </div>
            )}
            <div className="content-grid">
              <div className="column-stack">
                <ClimbForm onAdd={addClimb} busy={busy} />
                <SocialPanel key={user.id} userId={user.id} />
                <DataTransfer climbs={climbs} onImport={importClimbs} busy={busy} />
              </div>
              <div className="column-stack">
                <ClimbHistory climbs={climbs} onEdit={editClimb} onRemove={removeClimb} busy={busy} />
                <Achievements achievements={achievements} />
              </div>
            </div>
          </>
        )}
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>CLIMBING<span className="brand-accent">XP</span></span>
          <span>Supabase + PostgreSQL • Twoje przejścia na różnych urządzeniach</span>
        </div>
      </footer>
    </>
  );
}
