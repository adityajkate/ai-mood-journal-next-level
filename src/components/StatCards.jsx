import { Activity, ArrowDown, ArrowUp, BatteryCharging, Brain, Gauge, Minus, Sparkles, Target, Waves } from 'lucide-react';
import { average, currentStreak, longestStreak, readinessScore, standardDeviation, topThemes } from '../utils/analytics.js';

function trend(entries) {
  if (entries.length < 2) return { label: 'New', icon: Minus, detail: 'Add more entries' };
  const latest = entries[0].score;
  const previous = entries[1].score;
  const delta = latest - previous;
  if (delta > 4) return { label: `+${delta}`, icon: ArrowUp, detail: 'since previous entry' };
  if (delta < -4) return { label: `${delta}`, icon: ArrowDown, detail: 'since previous entry' };
  return { label: 'Stable', icon: Minus, detail: 'close to previous entry' };
}

function stabilityLabel(volatility) {
  if (volatility >= 20) return 'Variable';
  if (volatility >= 11) return 'Flexible';
  return 'Steady';
}

function readinessLabel(value) {
  if (value >= 78) return 'Protected';
  if (value >= 58) return 'Workable';
  if (value >= 38) return 'Needs care';
  return 'Low reserve';
}

export function StatCards({ entries, rangeEntries }) {
  const activeEntries = rangeEntries.length ? rangeEntries : entries;
  const trendData = trend(entries);
  const TrendIcon = trendData.icon;
  const volatility = standardDeviation(activeEntries);
  const themes = topThemes(activeEntries, 1);
  const readiness = readinessScore(activeEntries);

  const stats = [
    { label: 'Average mood', value: average(activeEntries), suffix: '/100', detail: `${activeEntries.length} ${activeEntries.length === 1 ? 'entry' : 'entries'} in view`, icon: Gauge },
    { label: 'Latest change', value: trendData.label, detail: trendData.detail, icon: TrendIcon },
    { label: 'Readiness', value: readinessLabel(readiness), detail: `${readiness || 0}/100 recovery capacity`, icon: BatteryCharging },
    { label: 'Journal streak', value: currentStreak(entries), suffix: 'd', detail: `best streak ${longestStreak(entries)}d`, icon: Waves },
    { label: 'Mood stability', value: stabilityLabel(volatility), detail: `volatility index ${volatility}`, icon: Activity },
    { label: 'Top driver', value: themes[0]?.theme || 'None', detail: themes[0] ? `${themes[0].count} mentions in view` : 'Add entries to detect themes', icon: Target },
    { label: 'Clarity index', value: average(activeEntries, 'clarity'), suffix: '/100', detail: 'AI + check-in signal', icon: Sparkles },
    { label: 'Stress load', value: average(activeEntries, 'stress'), suffix: '/100', detail: 'lower usually means more room', icon: Brain }
  ];

  return (
    <section className="stats-grid advanced-stats" aria-label="Mood summary">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <article className="stat-card glass-panel" key={item.label}>
            <span className="icon-chip"><Icon size={18} /></span>
            <p>{item.label}</p>
            <strong>{item.value}<small>{item.suffix}</small></strong>
            <span>{item.detail}</span>
          </article>
        );
      })}
    </section>
  );
}
