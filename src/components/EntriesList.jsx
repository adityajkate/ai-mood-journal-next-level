import { ChevronDown, Heart, Search, Sparkles, Trash2 } from 'lucide-react';
import { moodLabels } from '../utils/analytics.js';
import { formatTime, getRelativeDay } from '../utils/date.js';

const labels = ['all', ...moodLabels, 'Favorites'];

function SignalPill({ label, value }) {
  return <span className="signal-pill"><em>{label}</em>{value}</span>;
}

export function EntriesList({
  entries,
  allEntries,
  activeFilter,
  onFilterChange,
  query,
  onQueryChange,
  onDelete,
  onToggleFavorite,
  privacyMode
}) {
  return (
    <section className="entries-card glass-panel" aria-labelledby="entries-title">
      <div className="entries-header">
        <div>
          <p className="eyebrow">Past entries</p>
          <h2 id="entries-title">Searchable emotional memory</h2>
        </div>
        <div className="search-field">
          <Search size={17} />
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search text, emotions, triggers, themes" aria-label="Search entries" />
        </div>
      </div>

      <div className="filter-row" aria-label="Filter by mood label">
        {labels.map((label) => {
          const count = label === 'all'
            ? allEntries.length
            : label === 'Favorites'
              ? allEntries.filter((entry) => entry.favorite).length
              : allEntries.filter((entry) => entry.label === label).length;
          return (
            <button key={label} type="button" className={activeFilter === label ? 'active' : ''} onClick={() => onFilterChange(label)}>
              {label === 'all' ? 'All' : label}<span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="entry-list">
        {entries.length ? entries.map((entry) => (
          <article className={`entry-item advanced-entry ${entry.favorite ? 'favorite' : ''}`} key={entry.id}>
            <div className="entry-score" aria-label={`Mood score ${entry.score} out of 100`}>
              <strong>{entry.score}</strong>
              <span>{entry.label}</span>
            </div>
            <div className="entry-body">
              <div className="entry-meta">
                <span>{getRelativeDay(entry.createdAt)}</span>
                <span>{formatTime(entry.createdAt)}</span>
                <span>{entry.source}</span>
                <span>Confidence {entry.confidence}%</span>
                {entry.favorite ? <span>Favorite</span> : null}
              </div>
              <p className="entry-text">{privacyMode ? 'Journal text hidden in privacy mode.' : entry.text}</p>
              <p className="entry-insight"><Sparkles size={15} /> {entry.insight}</p>
              <div className="entry-signal-row">
                <SignalPill label="Energy" value={entry.energy} />
                <SignalPill label="Stress" value={entry.stress} />
                <SignalPill label="Clarity" value={entry.clarity} />
                <SignalPill label="Recovery" value={entry.recovery} />
                <SignalPill label="Strain" value={entry.strain} />
              </div>
              <div className="theme-row advanced-theme-row">
                {entry.emotions?.map((emotion) => <span className="emotion-chip" key={emotion}>{emotion}</span>)}
                {entry.themes?.map((theme) => <span key={theme}>{theme}</span>)}
                {entry.needs?.map((need) => <span className="need-chip" key={need}>{need}</span>)}
              </div>
              <details className="entry-details">
                <summary><ChevronDown size={15} /> Deep insight</summary>
                <div className="entry-prompts advanced-prompts">
                  <p><strong>Triggers:</strong> {entry.triggers?.join(', ') || 'None detected'}</p>
                  <p><strong>Reframe:</strong> {entry.reframe}</p>
                  <p><strong>Next move:</strong> {entry.suggestedAction}</p>
                  <p><strong>Question:</strong> {entry.reflectionQuestion}</p>
                  <p><strong>Micro plan:</strong> {entry.microPlan?.join(' → ')}</p>
                </div>
              </details>
            </div>
            <div className="entry-actions">
              <button className={`icon-button ${entry.favorite ? 'active' : ''}`} onClick={() => onToggleFavorite(entry.id)} aria-label={entry.favorite ? 'Remove favorite' : 'Favorite entry'}>
                <Heart size={17} />
              </button>
              <button className="icon-button danger" onClick={() => onDelete(entry.id)} aria-label="Delete entry">
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        )) : (
          <div className="no-results">
            <strong>No matching entries</strong>
            <span>Try a different search, range, or mood filter.</span>
          </div>
        )}
      </div>
    </section>
  );
}
