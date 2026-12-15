import { useState } from 'react';
import { supabase } from '../services/supabaseClient.js';

export default function AuthPanel() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (waiting) return;
    setWaiting(true);
    setMessage('');
    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setMessage(data.session
          ? 'Konto utworzone. Możesz już korzystać z dziennika.'
          : 'Sprawdź wiadomość e-mail i potwierdź konto. Potem się zaloguj.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(), password,
        });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(`Nie udało się ${mode === 'register' ? 'utworzyć konta' : 'zalogować'}: ${error.message}`);
    } finally {
      setWaiting(false);
    }
  }

  return (
    <section className="panel auth-panel" aria-labelledby="auth-title">
      <span className="eyebrow">SYNCHRONIZACJA W CHMURZE</span>
      <h2 id="auth-title">{mode === 'login' ? 'Zaloguj się' : 'Załóż konto'}</h2>
      <p className="muted">Po zalogowaniu tym samym kontem zobaczysz swoje drogi na innych komputerach.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="field-label" htmlFor="auth-email">Adres e-mail</label>
        <input id="auth-email" className="field-input" type="email" autoComplete="email" required
          value={email} onChange={event => setEmail(event.target.value)} />
        <label className="field-label" htmlFor="auth-password">Hasło</label>
        <input id="auth-password" className="field-input" type="password" minLength={6} required
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          value={password} onChange={event => setPassword(event.target.value)} />
        <button className="btn btn-primary btn-wide" type="submit" disabled={waiting}>
          {waiting ? 'Przetwarzanie…' : (mode === 'login' ? 'Zaloguj' : 'Utwórz konto')}
        </button>
      </form>
      <button className="btn btn-secondary btn-wide auth-toggle" type="button" disabled={waiting}
        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage(''); }}>
        {mode === 'login' ? 'Nie masz konta? Zarejestruj się' : 'Masz już konto? Zaloguj się'}
      </button>
      {message && <p className="data-status" role="status">{message}</p>}
    </section>
  );
}
