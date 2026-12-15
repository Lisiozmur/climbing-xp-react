import { useState } from 'react';
import { calculateXP } from '../utils/scoring.js';
import { grades, styles } from '../data/grades.js';

export const emptyClimb = {
  nazwa: '',
  skala: 'fr',
  trudnosc: grades.fr[0],
  styl: 'OS',
};

export function ClimbFields({ value, onChange, idPrefix }) {
  function update(field, nextValue) {
    if (field === 'skala') {
      onChange({ ...value, skala: nextValue, trudnosc: grades[nextValue][0] });
    } else {
      onChange({ ...value, [field]: nextValue });
    }
  }

  return (
    <div className="field-stack">
      <div className="field">
        <label className="field-label" htmlFor={`${idPrefix}-name`}>Nazwa drogi</label>
        <input
          id={`${idPrefix}-name`} className="field-input" type="text"
          required maxLength={200} placeholder="Np. Chiński Maharadża"
          value={value.nazwa} onChange={event => update('nazwa', event.target.value)}
        />
      </div>

      <fieldset className="field fieldset-reset">
        <legend className="field-label">Skala trudności</legend>
        <div className="segmented">
          {[['fr', 'Francuska'], ['kurtyka', 'Kurtyki']].map(([key, label]) => (
            <label key={key} className={`segment ${value.skala === key ? 'selected' : ''}`}>
              <input type="radio" name={`${idPrefix}-scale`} value={key}
                checked={value.skala === key}
                onChange={() => update('skala', key)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label className="field-label" htmlFor={`${idPrefix}-grade`}>Wycena drogi</label>
        <select id={`${idPrefix}-grade`} className="field-input" required
          value={value.trudnosc} onChange={event => update('trudnosc', event.target.value)}>
          {grades[value.skala].map(grade => <option key={grade} value={grade}>{grade}</option>)}
        </select>
      </div>

      <fieldset className="field fieldset-reset">
        <legend className="field-label">Sposób przejścia</legend>
        <div className="style-grid">
          {styles.map(style => (
            <label key={style.value} className={`style-choice ${value.styl === style.value ? 'selected' : ''}`}>
              <input type="radio" name={`${idPrefix}-style`} value={style.value}
                checked={value.styl === style.value}
                onChange={() => update('styl', style.value)} />
              <span>{style.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export default function ClimbForm({ onAdd, busy = false }) {
  const [form, setForm] = useState(emptyClimb);
  const previewXP = calculateXP(form);

  async function submit(event) {
    event.preventDefault();
    if (busy || !form.nazwa.trim()) return;
    if (await onAdd({ ...form, nazwa: form.nazwa.trim() })) {
      setForm(previous => ({ ...previous, nazwa: '' }));
    }
  }

  return (
    <section className="panel" aria-labelledby="form-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">NOWE PRZEJŚCIE</span>
          <h2 id="form-heading">Dodaj drogę</h2>
        </div>
        <span className="section-symbol" aria-hidden="true">＋</span>
      </div>
      <form onSubmit={submit}>
        <ClimbFields value={form} onChange={setForm} idPrefix="add" />
        <div className="xp-preview">
          <span>Za to przejście otrzymasz</span>
          <strong>+{previewXP} XP</strong>
        </div>
        <button className="btn btn-primary btn-wide" type="submit" disabled={busy}>{busy ? "Zapisuję…" : "Dodaj przejście"} <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  );
}
