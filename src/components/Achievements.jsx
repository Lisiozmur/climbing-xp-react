export default function Achievements({ achievements }) {
  const achievedCount = achievements.filter(item => item.achieved).length;
  return (
    <section className="panel achievements-panel" aria-labelledby="achievements-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">WYZYWANIA</span>
          <h2 id="achievements-heading">Odznaki wspinacza</h2>
        </div>
        <span className="count-pill">{achievedCount} / {achievements.length}</span>
      </div>
      <ul className="badges-grid">
        {achievements.map(badge => (
          <li key={badge.id} className={`badge-card ${badge.achieved ? 'is-earned' : ''}`}>
            <span className="badge-icon" aria-hidden="true">{badge.icon}</span>
            <div className="badge-info">
              <strong>{badge.name}</strong>
              <p>{badge.description}</p>
              <span className="badge-status">{badge.achieved ? '✓ Zdobyta' : `${Math.min(badge.current, badge.target)} / ${badge.target}`}</span>
              <div className="badge-track" aria-hidden="true">
                <div style={{ width: `${Math.min(100, badge.current / badge.target * 100)}%` }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
