export default function StatsPanel({ stats }) {
  return (
    <section className="stats-panel" aria-label="Statystyki wspinacza">
      <div className="stats-main">
        <div>
          <span className="eyebrow">TWÓJ PROGRES</span>
          <div className="stats-caption">Łączne doświadczenie</div>
          <div className="stats-number">{stats.totalXP} <span>XP</span></div>
        </div>
        <div className="level-bubble">
          <span>POZIOM</span>
          <strong>{stats.level}</strong>
        </div>
      </div>
      <div className="progress-topline">
        <span>Postęp do poziomu {stats.level + 1}</span>
        <strong>{Math.round(stats.percent)}%</strong>
      </div>
      <div className="progress-track" role="progressbar" aria-label="Postęp do następnego poziomu"
        aria-valuemin={0} aria-valuemax={stats.rangeXP} aria-valuenow={stats.currentXP}>
        <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
      </div>
      <div className="progress-labels">
        <span>{stats.currentXP} / {stats.rangeXP} XP</span>
        <span>Brakuje {stats.remainingXP} XP</span>
      </div>
      <div className="stats-footer">
        <span className="stats-footer-icon" aria-hidden="true">↗</span>
        <span>Ukończone drogi</span>
        <strong>{stats.routes}</strong>
      </div>
    </section>
  );
}
