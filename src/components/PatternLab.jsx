import { ActivitySquare, BarChart3, CircleDot, Network, Tags } from 'lucide-react';
import { countList, signalCorrelations, weekdayAverages } from '../utils/analytics.js';

function CorrelationRow({ item }) {
  const direction = item.value >= 0 ? 'supports mood' : 'moves opposite';
  return (
    <div className="correlation-row">
      <span>{item.signal}</span>
      <div><i style={{ width: `${Math.max(6, item.strength)}%` }} /></div>
      <em>{item.value > 0 ? '+' : ''}{item.value} · {direction}</em>
    </div>
  );
}

export function PatternLab({ entries }) {
  const correlations = signalCorrelations(entries).slice(0, 6);
  const weekdays = weekdayAverages(entries);
  const emotions = countList(entries, 'emotions', 8);
  const triggers = countList(entries, 'triggers', 6);
  const activities = countList(entries, 'activities', 6);
  const maxWeekday = Math.max(1, ...weekdays.map((row) => row.mood));

  return (
    <section className="pattern-lab glass-panel" id="patterns" aria-labelledby="patterns-title">
      <div className="section-heading compact">
        <span className="icon-chip"><Network size={18} /></span>
        <div>
          <p className="eyebrow">Pattern lab</p>
          <h2 id="patterns-title">What seems linked to your mood?</h2>
        </div>
      </div>

      <div className="pattern-grid">
        <article className="pattern-card wide">
          <span><ActivitySquare size={15} /> Signal correlation</span>
          {entries.length >= 3 ? correlations.map((item) => <CorrelationRow key={item.signal} item={item} />) : (
            <p className="muted-copy">Add at least three entries to calculate signal links.</p>
          )}
        </article>

        <article className="pattern-card">
          <span><BarChart3 size={15} /> Weekday rhythm</span>
          <div className="weekday-bars">
            {weekdays.map((row) => (
              <div key={row.day} title={`${row.day}: ${row.count ? `${row.mood}/100` : 'no entries'}`}>
                <i style={{ height: `${row.count ? Math.max(10, (row.mood / maxWeekday) * 100) : 4}%` }} />
                <small>{row.day}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="pattern-card">
          <span><CircleDot size={15} /> Emotional vocabulary</span>
          <div className="cloud-row">
            {emotions.length ? emotions.map((item) => <em key={item.name} style={{ '--weight': Math.min(1.35, 0.85 + item.count / 8) }}>{item.name}<small>{item.count}</small></em>) : <p className="muted-copy">Emotion chips will appear here.</p>}
          </div>
        </article>

        <article className="pattern-card">
          <span><Tags size={15} /> Frequent triggers</span>
          <div className="compact-list">
            {(triggers.length ? triggers : [{ name: 'Triggers pending', count: 0 }]).map((item) => <small key={item.name}>{item.name}<strong>{item.count || '—'}</strong></small>)}
          </div>
        </article>

        <article className="pattern-card">
          <span><Tags size={15} /> Supportive activities</span>
          <div className="compact-list">
            {(activities.length ? activities : [{ name: 'Activities pending', count: 0 }]).map((item) => <small key={item.name}>{item.name}<strong>{item.count || '—'}</strong></small>)}
          </div>
        </article>
      </div>
    </section>
  );
}
