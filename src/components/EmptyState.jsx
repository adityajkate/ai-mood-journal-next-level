import { BarChart3, BrainCircuit, PenLine, Sparkles } from 'lucide-react';

export function EmptyState({ onAddSamples }) {
  return (
    <section className="empty-state glass-panel next-empty">
      <div className="empty-illustration" aria-hidden="true"><PenLine size={30} /><BrainCircuit size={30} /><BarChart3 size={30} /></div>
      <p className="eyebrow">Ready when you are</p>
      <h2>Your first entry turns Stillpoint into a personal pattern engine.</h2>
      <p>Write one honest check-in, or load realistic sample data to preview advanced dashboards, correlations, weekly review, and coaching cards.</p>
      <button className="secondary-button" onClick={onAddSamples} type="button"><Sparkles size={16} /> Load next-level sample data</button>
    </section>
  );
}
