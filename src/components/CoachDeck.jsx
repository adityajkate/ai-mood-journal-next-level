import { CheckCircle2, HeartHandshake, LifeBuoy, MessageCircle, RefreshCcw } from 'lucide-react';

export function CoachDeck({ entries }) {
  const latest = entries[0];
  const riskSupport = latest?.riskLevel === 'support';

  return (
    <section className="coach-deck glass-panel" aria-labelledby="coach-title">
      <div className="section-heading compact">
        <span className="icon-chip"><HeartHandshake size={18} /></span>
        <div>
          <p className="eyebrow">Coaching deck</p>
          <h2 id="coach-title">From insight to next move</h2>
        </div>
      </div>

      {riskSupport ? (
        <div className="support-alert">
          <LifeBuoy size={18} />
          <p>This entry may need immediate human support. Contact local emergency services or a trusted person now if you may hurt yourself or cannot stay safe.</p>
        </div>
      ) : null}

      <div className="coach-grid">
        <article className="coach-card emphasis">
          <span><MessageCircle size={15} /> Reframe</span>
          <p>{latest?.reframe || 'Write one entry and this card will turn the signal into a grounded reframe.'}</p>
        </article>
        <article className="coach-card">
          <span><RefreshCcw size={15} /> Reset</span>
          <p>{latest?.suggestedAction || 'Pick a tiny action that makes the next hour easier, not perfect.'}</p>
        </article>
      </div>

      <div className="micro-plan">
        <strong>3-step micro plan</strong>
        {(latest?.microPlan?.length ? latest.microPlan : ['Write what is most present.', 'Name one need.', 'Take one small action.']).map((step) => (
          <span key={step}><CheckCircle2 size={15} /> {step}</span>
        ))}
      </div>
      <p className="affirmation">{latest?.affirmation || 'Your first entry will create a personal affirmation here.'}</p>
    </section>
  );
}
