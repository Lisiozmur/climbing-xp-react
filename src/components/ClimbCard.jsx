import { useState } from 'react';
import { calculateXP } from '../utils/scoring.js';
import { ClimbFields } from './ClimbForm.jsx';

export default function ClimbCard({ climb, onEdit, onRemove, busy = false }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    nazwa: climb.nazwa,
    skala: climb.skala,
    trudnosc: climb.trudnosc,
    styl: climb.styl,
  });

  function startEdit() {
    setDraft({ nazwa: climb.nazwa, skala: climb.skala,
      trudnosc: climb.trudnosc, styl: climb.styl });
    setEditing(true);
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    if (await onEdit(climb.id, { ...draft, nazwa: draft.nazwa.trim() })) {
      setEditing(false);
    }
  }

  return (
    <li className="climb-card">
      <div className="climb-card-top">
        <strong className="climb-name">{climb.nazwa}</strong>
        <strong className="climb-xp">+{climb.xp} XP</strong>
      </div>
      <div className="climb-card-bottom">
        <span className="climb-meta">
          <span className="grade-pill">{climb.trudnosc}</span>
          <span>{climb.skala === 'kurtyka' ? 'Kurtyki' : 'Francuska'}</span>
          <span aria-hidden="true">·</span>
          <span>{climb.styl}</span>
        </span>
        <div className="climb-actions">
          <button type="button" className="btn btn-small btn-soft"
            aria-expanded={editing} disabled={busy} onClick={() => editing ? setEditing(false) : startEdit()}>
            {editing ? 'Zamknij' : 'Edytuj'}
          </button>
          <button type="button" className="btn btn-small btn-danger"
            disabled={busy} onClick={() => void onRemove(climb.id)}>Usuń</button>
        </div>
      </div>
      {editing && (
        <form className="edit-panel" onSubmit={save} aria-label={`Edycja drogi ${climb.nazwa}`}>
          <div className="edit-header">Edytuj przejście</div>
          <ClimbFields value={draft} onChange={setDraft} idPrefix={`edit-${climb.id}`} />
          <div className="xp-preview">
            <span>XP po zapisaniu</span>
            <strong>+{calculateXP(draft)} XP</strong>
          </div>
          <div className="edit-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Anuluj</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Zapisuję…" : "Zapisz zmiany"}</button>
          </div>
        </form>
      )}
    </li>
  );
}
