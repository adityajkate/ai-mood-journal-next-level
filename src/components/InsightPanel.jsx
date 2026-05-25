import { BrainCircuit, CheckCircle2, Compass, Lightbulb, Repeat2, Shield, Sparkles } from 'lucide-react';
import { average, countList, patternSummary, topThemes } from '../utils/analytics.js';

export function InsightPanel({ entries }) {
  const summary = patternSummary(entries);
  const latest = entries[0];
  const themes = topThemes(entries, 4);
  const emotions = countList(entries, 'emotions', 6);

  return (
    <section className="insight-card glass-panel advanced-insight" aria-labelledby="insight-title">
      <div className="section-heading compact">
        <span className="icon-chip"><BrainCircuit size={18} /></span>
        <div>
          <p className="eyebrow">Personal pattern brief</p>
          <h2 id="insight-title">{summary.headline}</h2>
        </div>
      </div>
      <p className="insight-lede">{summary.detail}</p>

      <div className="insight-grid next-level-grid">
        <div className="brief-block emphasis">
          <span><Sparkles size={16} /> Latest insight</span>
          <p>{latest?.insight || 'Your next entry will create a personalized brief here.'}</p>
        </div>
        <div className="brief-block">
          <span><Compass size={16} /> Suggested next move</span>
          <p>{latest?.suggestedAction || summary.actions[0]}</p>
        </div>
        <div className="brief-block">
          <span><Lightbulb size={16} /> Reflection question</span>
          <p>{latest?.reflectionQuestion || 'What would make today feel slightly easier to meet?'}</p>
        </div>
        <div className="brief-block">
          <span><Repeat2 size={16} /> Reframe</span>
          <p>{latest?.reframe || 'This feeling is information, not a final verdict.'}</p>
        </div>
      </div>

      <div className="protect-change-grid">
        <article><span><Shield size={15} /> Protect</span><p>{summary.protect}</p></article>
        <article><span><Repeat2 size={15} /> Change</span><p>{summary.change}</p></article>
        <article><span><Lightbulb size={15} /> Experiment</span><p>{summary.experiment}</p></article>
      </div>

      <div className="action-list" aria-label="Recommended actions">
        {summary.actions.map((action) => (
          <span key={action}><CheckCircle2 size={15} /> {action}</span>
        ))}
      </div>

      <div className="theme-meter-list" aria-label="Top themes">
        {themes.map((theme) => (
          <div className="theme-meter" key={theme.theme}>
            <span>{theme.theme}</span>
            <div><i style={{ width: `${Math.min(100, (theme.count / Math.max(1, entries.length)) * 100)}%` }} /></div>
            <em>{theme.count}</em>
          </div>
        ))}
      </div>

      {emotions.length ? (
        <div className="emotion-strip">
          {emotions.map((emotion) => <span key={emotion.name}>{emotion.name}<em>{emotion.count}</em></span>)}
        </div>
      ) : null}

      {entries.length ? (
        <div className="brief-footer">
          <span>Average mood {average(entries)}/100</span>
          <span>Energy {average(entries, 'energy')}/100</span>
          <span>Stress {average(entries, 'stress')}/100</span>
          <span>Recovery {average(entries, 'recovery')}/100</span>
        </div>
      ) : null}
    </section>
  );
}
