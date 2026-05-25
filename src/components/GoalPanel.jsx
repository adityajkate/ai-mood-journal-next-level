import { CalendarCheck2, Flame, Trophy } from 'lucide-react';
import { currentStreak, goalProgress, longestStreak } from '../utils/analytics.js';

export function GoalPanel({ entries, settings }) {
  const progress = goalProgress(entries, settings.weeklyGoal);
  const streak = currentStreak(entries);
  const best = longestStreak(entries);

  return (
    <section className="goal-card glass-panel" aria-labelledby="goal-title">
      <div className="section-heading compact">
        <span className="icon-chip"><Trophy size={18} /></span>
        <div>
          <p className="eyebrow">Momentum system</p>
          <h2 id="goal-title">Weekly consistency goal</h2>
        </div>
      </div>
      <div className="goal-ring" style={{ '--progress': progress.percent }}>
        <strong>{progress.percent}%</strong>
        <span>{progress.days}/{progress.goal} days</span>
      </div>
      <div className="goal-copy">
        <p>{progress.remaining ? `${progress.remaining} check-in${progress.remaining === 1 ? '' : 's'} left to hit this week’s goal.` : 'Goal reached. Keep it light and sustainable.'}</p>
      </div>
      <div className="goal-stats">
        <span><Flame size={15} /> Current streak <strong>{streak}d</strong></span>
        <span><CalendarCheck2 size={15} /> Best streak <strong>{best}d</strong></span>
      </div>
    </section>
  );
}
