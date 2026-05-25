import { Activity, BrainCircuit, Flame, Gauge, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { average, bestDay, goalProgress, readinessScore, standardDeviation, topThemes } from '../utils/analytics.js';

function scoreBand(value) {
  if (value >= 75) return 'Strong';
  if (value >= 55) return 'Steady';
  if (value >= 38) return 'Careful';
  return 'Recovery';
}

export function CommandCenter({ entries, settings }) {
  const latest = entries[0];
  const readiness = readinessScore(entries);
  const volatility = standardDeviation(entries.slice(0, 14));
  const goal = goalProgress(entries, settings.weeklyGoal);
  const theme = topThemes(entries, 1)[0];
  const day = bestDay(entries);
  const avg = average(entries);
  
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <section className="command-center cinematic-hero" aria-labelledby="command-title">
      <div className="hero-content">
        <p className="eyebrow stagger-1">{today}</p>
        <h1 id="command-title" className="massive-title">
          <span className="stagger-2">Stillpoint.</span>
        </h1>
        <div className="hero-actions stagger-3" style={{ marginTop: '1.5rem' }}>
          <a className="primary-button magnetic" href="#journal-entry">Check in</a>
          <a className="secondary-button" href="#patterns">Patterns</a>
        </div>
      </div>

      <div className="hero-dashboard stagger-4" aria-label="Command center snapshot">
        <div className="orb-card glowing">
          <div className="orb" style={{ '--score': readiness }}>
            <span>{readiness || '—'}</span>
          </div>
          <div className="orb-meta">
            <p>Readiness</p>
            <strong>{entries.length ? scoreBand(readiness) : 'No data yet'}</strong>
          </div>
        </div>
        
        <div className="hero-metrics-stack">
          <div className="mini-metric-grid asymmetric">
            <article>
              <Gauge size={18} />
              <span>Avg mood</span>
              <strong>{avg || '—'}</strong>
            </article>
            <article>
              <Flame size={18} />
              <span>Goal</span>
              <strong>{goal.days}/{goal.goal}</strong>
            </article>
            <article>
              <Activity size={18} />
              <span>Volatility</span>
              <strong>{volatility || '—'}</strong>
            </article>
            <article>
              <TrendingUp size={18} />
              <span>Best</span>
              <strong>{day.day}</strong>
            </article>
          </div>
          
          <div className="hero-badges">
            <span className="badge"><Sparkles size={14} /> {latest ? latest.label : 'Start'}</span>
            <span className="badge"><BrainCircuit size={14} /> {theme?.theme || 'Drivers pending'}</span>
            <span className="badge"><ShieldCheck size={14} /> {settings.apiKey ? 'NVIDIA' : 'Local'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
