import { BookOpenCheck, Download, Sparkles } from 'lucide-react';
import { weeklyReview } from '../utils/analytics.js';
import { exportWeeklyReview } from '../services/storage.js';

function ReviewList({ title, items }) {
  return (
    <div className="review-list">
      <strong>{title}</strong>
      {items.map((item) => <span key={item}><Sparkles size={14} /> {item}</span>)}
    </div>
  );
}

export function WeeklyReview({ entries }) {
  const review = weeklyReview(entries);

  return (
    <section className="weekly-review glass-panel" aria-labelledby="weekly-title">
      <div className="section-heading compact">
        <span className="icon-chip"><BookOpenCheck size={18} /></span>
        <div>
          <p className="eyebrow">Weekly review</p>
          <h2 id="weekly-title">{review.title}</h2>
        </div>
        <button className="ghost-pill" type="button" onClick={() => exportWeeklyReview(entries)} disabled={!entries.length}>
          <Download size={15} /> Markdown
        </button>
      </div>
      <p className="insight-lede">{review.summary}</p>
      <div className="review-grid">
        <ReviewList title="Wins" items={review.wins} />
        <ReviewList title="Watchouts" items={review.watchouts} />
        <ReviewList title="Next week" items={review.nextWeek} />
      </div>
    </section>
  );
}
