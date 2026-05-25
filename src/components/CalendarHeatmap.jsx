import { CalendarDays } from 'lucide-react';
import { calendarRows } from '../utils/analytics.js';

function intensity(score) {
  if (score === null) return 'empty';
  if (score >= 78) return 'high';
  if (score >= 58) return 'medium';
  if (score >= 38) return 'low';
  return 'very-low';
}

export function CalendarHeatmap({ entries }) {
  const days = calendarRows(entries, 84);

  return (
    <section className="calendar-card glass-panel" aria-labelledby="calendar-title">
      <div className="section-heading compact">
        <span className="icon-chip"><CalendarDays size={18} /></span>
        <div>
          <p className="eyebrow">Twelve-week rhythm</p>
          <h2 id="calendar-title">Consistency heatmap</h2>
        </div>
      </div>
      <div className="heatmap heatmap-12" aria-label="Mood scores by day">
        {days.map((day) => (
          <div key={day.key} className={`heatmap-cell ${intensity(day.score)}`} title={day.label} aria-label={day.label}>
            <span>{day.count > 1 ? day.count : ''}</span>
          </div>
        ))}
      </div>
      <div className="heatmap-legend"><span>Lower</span><i className="very-low" /><i className="low" /><i className="medium" /><i className="high" /><span>Higher</span></div>
    </section>
  );
}
