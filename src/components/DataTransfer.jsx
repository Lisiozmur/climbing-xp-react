import { useRef, useState } from 'react';
import { parseImport } from '../services/climbsStorage.js';

export default function DataTransfer({ climbs, onImport, busy = false }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('');

  function exportFile() {
    const content = JSON.stringify(climbs, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `climbing-xp-historia-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatus('Kopia historii została przygotowana do pobrania.');
  }

  async function importFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const entries = parseImport(await file.text());
      if (!window.confirm(
        `Dodać do chmury ${entries.length} przejść z pliku? Istniejące ${climbs.length} przejść pozostaną bez zmian. Ponowny import tego samego pliku może utworzyć duplikaty.`
      )) {
        setStatus('Import anulowany — obecna historia pozostała bez zmian.');
        return;
      }
      if (await onImport(entries)) setStatus(`Dodano ${entries.length} przejść do chmury.`);
      else setStatus('Nie udało się dodać przejść. Sprawdź komunikat aplikacji.');
    } catch (error) {
      setStatus(`Błąd importu: ${error.message}`);
    }
  }

  return (
    <section className="panel data-panel" aria-labelledby="data-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">TWOJE DANE</span>
          <h2 id="data-heading">Kopia historii</h2>
        </div>
      </div>
      <p className="muted">Twoja historia jest już w chmurze. Eksport tworzy kopię JSON; import dopisuje drogi do konta (nie usuwa dotychczasowych). Nie importuj dwa razy tego samego pliku, bo powstaną duplikaty.</p>
      <div className="transfer-buttons">
        <button type="button" className="btn btn-secondary" onClick={exportFile}>↓ Eksport JSON</button>
        <button type="button" className="btn btn-secondary" onClick={() => inputRef.current?.click()} disabled={busy}>↑ Import JSON</button>
        <input ref={inputRef} className="visually-hidden" type="file" accept=".json,application/json"
          onChange={importFile} aria-label="Wybierz plik historii JSON" />
      </div>
      {status && <p className="data-status" role="status">{status}</p>}
    </section>
  );
}
