import ClimbCard from './ClimbCard.jsx';

export default function ClimbHistory({ climbs, onEdit, onRemove, busy = false }) {
  return (
    <section className="panel" aria-labelledby="history-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DZIENNIK</span>
          <h2 id="history-heading">Historia wspinania</h2>
        </div>
        <span className="count-pill">{climbs.length} {climbs.length === 1 ? 'droga' : 'przejść'}</span>
      </div>
      {climbs.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">⛰</span>
          <strong>Twoja historia jest pusta</strong>
          <p>Dodaj pierwszą drogę i zacznij zdobywać XP.</p>
        </div>
      ) : (
        <ul className="climb-list">
          {[...climbs].reverse().map(climb => (
            <ClimbCard key={climb.id} climb={climb} onEdit={onEdit} onRemove={onRemove} busy={busy} />
          ))}
        </ul>
      )}
    </section>
  );
}
