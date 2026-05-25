import { useMemo, useState } from 'react';
import { AppShell } from './components/AppShell.jsx';
import { CalendarHeatmap } from './components/CalendarHeatmap.jsx';
import { ChartPanel } from './components/ChartPanel.jsx';
import { CoachDeck } from './components/CoachDeck.jsx';
import { CommandCenter } from './components/CommandCenter.jsx';
import { DataControls } from './components/DataControls.jsx';
import { EmptyState } from './components/EmptyState.jsx';
import { EntriesList } from './components/EntriesList.jsx';
import { EntryComposer } from './components/EntryComposer.jsx';
import { GoalPanel } from './components/GoalPanel.jsx';
import { InsightPanel } from './components/InsightPanel.jsx';
import { PatternLab } from './components/PatternLab.jsx';
import { SettingsPanel } from './components/SettingsPanel.jsx';
import { StatCards } from './components/StatCards.jsx';
import { WeeklyReview } from './components/WeeklyReview.jsx';
import { analyzeMood } from './services/moodAnalyzer.js';
import { loadEntries, loadSettings, saveEntries, saveSettings } from './services/storage.js';
import { filterByRange, sortEntries } from './utils/analytics.js';

const createId = () => crypto?.randomUUID?.() || `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function sampleEntries() {
  const base = Date.now();
  const day = 1000 * 60 * 60 * 24;
  const rows = [
    ['I felt unusually clear today. Work was busy, but I took a walk before messages and it helped me respond instead of react.', 78, 'Settled', ['Workload', 'Body'], ['Calm', 'Focused'], ['Walk', 'Work'], 72, 38, 82, 72, 80, 58, 10],
    ['I woke up tired and everything felt like too much. I kept avoiding one important email and it made the day heavier.', 42, 'Heavy', ['Workload', 'Energy'], ['Overwhelmed', 'Tired'], ['Screen time', 'Work'], 31, 76, 38, 35, 40, 42, 9],
    ['Had dinner with a friend and felt seen. I still have a lot to solve, but tonight reminded me I am not carrying everything alone.', 84, 'Bright', ['Relationships', 'Support'], ['Grateful', 'Loved'], ['Friends'], 78, 28, 76, 68, 75, 88, 8],
    ['Mixed day. Some progress, some anxiety. I need a slower morning and fewer tabs open in my head.', 61, 'Mixed', ['Direction', 'Focus'], ['Anxious', 'Hopeful'], ['Deep work', 'Screen time'], 58, 55, 49, 58, 48, 50, 7],
    ['I finished the presentation and took ten minutes outside. I feel more capable than I did this morning.', 73, 'Settled', ['Workload', 'Body', 'Direction'], ['Proud', 'Relieved'], ['Nature', 'Work'], 68, 44, 70, 62, 70, 55, 6],
    ['I was frustrated by a conversation that felt unfair. Later I wrote down what boundary I actually wanted.', 54, 'Mixed', ['Relationships', 'Clarity'], ['Angry', 'Focused'], ['Family', 'Journal'], 52, 66, 62, 57, 63, 48, 5],
    ['Slept better and noticed I was less reactive. The tasks were the same, but the day felt less sharp.', 76, 'Settled', ['Body', 'Workload'], ['Calm', 'Hopeful'], ['Sleep', 'Work'], 70, 39, 72, 82, 69, 55, 4],
    ['I scrolled too much and felt scattered. Nothing terrible happened, but I ended the day with a foggy mind.', 47, 'Heavy', ['Focus', 'Body'], ['Numb', 'Stuck'], ['Screen time'], 39, 62, 34, 44, 32, 38, 3],
    ['A long call with my team helped. I felt useful and more connected to the project again.', 81, 'Bright', ['Workload', 'Support'], ['Focused', 'Connected'], ['Work', 'Friends'], 77, 30, 78, 66, 82, 76, 2],
    ['Today was quiet. Not amazing, not bad. I cooked, cleaned a little, and felt more stable by evening.', 69, 'Settled', ['Home', 'Body'], ['Calm'], ['Music', 'Sleep'], 64, 41, 66, 60, 65, 58, 1]
  ];

  return rows.map(([text, score, label, themes, emotions, activities, energy, stress, clarity, sleep, focus, social, offset], index) => ({
    id: createId(),
    text,
    score,
    label,
    insight: score >= 70
      ? 'A supportive pattern is visible: recovery and context are creating more emotional room.'
      : 'The entry suggests load is outpacing recovery; one small reset may reduce the pressure.',
    themes,
    emotions,
    activities,
    sentiment: score >= 70 ? 'Neutral-positive' : 'Mixed',
    energy,
    stress,
    clarity,
    needs: stress > 60 ? ['Decompression', 'Clarity'] : ['Maintenance'],
    triggers: stress > 60 ? ['Time pressure', 'Attention overload'] : ['No strong trigger detected'],
    suggestedAction: score >= 70 ? 'Protect the recovery pattern that worked today.' : 'Reduce one input and define one next step.',
    reflectionQuestion: score >= 70 ? 'What helped this feel more workable?' : 'What would lower the pressure by 5%?',
    reframe: score >= 70 ? 'This is a cue to repeat what supports you.' : 'This feeling is a load signal, not a personal failure.',
    affirmation: score >= 70 ? 'You can protect what is working.' : 'A difficult day can still become useful data.',
    microPlan: score >= 70 ? ['Name the helpful pattern.', 'Schedule ten minutes for it.', 'Keep tomorrow simple.'] : ['Drink water.', 'Close one tab or input.', 'Write the first next step.'],
    riskLevel: 'normal',
    confidence: 82,
    source: 'Sample',
    favorite: index === 2,
    checkin: { energy, stress, sleep, focus, social, body: Math.round((energy + sleep) / 2) },
    createdAt: new Date(base - day * offset).toISOString()
  }));
}

export default function App() {
  const [entries, setEntries] = useState(() => loadEntries());
  const [settings, setSettings] = useState(() => loadSettings());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState('30');

  const orderedEntries = useMemo(() => sortEntries(entries), [entries]);
  const rangeEntries = useMemo(() => filterByRange(orderedEntries, range), [orderedEntries, range]);
  const activeEntries = rangeEntries.length ? rangeEntries : orderedEntries;

  const filteredEntries = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return rangeEntries.filter((entry) => {
      const searchable = [
        entry.text,
        entry.label,
        entry.sentiment,
        entry.themes?.join(' '),
        entry.needs?.join(' '),
        entry.emotions?.join(' '),
        entry.activities?.join(' '),
        entry.triggers?.join(' '),
        entry.tags?.join(' ')
      ].join(' ').toLowerCase();
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);
      const matchesFilter = activeFilter === 'all' || (activeFilter === 'Favorites' ? entry.favorite : entry.label === activeFilter);
      return matchesQuery && matchesFilter;
    });
  }, [rangeEntries, activeFilter, query]);

  const persistEntries = (nextEntries) => {
    const sorted = sortEntries(nextEntries);
    setEntries(sorted);
    saveEntries(sorted);
  };

  const handleAnalyze = async ({ text, checkin, metadata }) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeMood({ text, checkin, metadata, settings });
      const nextEntry = { id: createId(), text, checkin, ...metadata, ...result, createdAt: new Date().toISOString() };
      persistEntries([nextEntry, ...orderedEntries]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm('Delete this journal entry?');
    if (!confirmed) return;
    persistEntries(orderedEntries.filter((entry) => entry.id !== id));
  };

  const handleToggleFavorite = (id) => {
    persistEntries(orderedEntries.map((entry) => (entry.id === id ? { ...entry, favorite: !entry.favorite } : entry)));
  };

  const handleSettingsChange = (nextSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleQuickTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    handleSettingsChange({ ...settings, theme: nextTheme });
  };

  const handleAddSamples = () => persistEntries([...sampleEntries(), ...orderedEntries]);
  const handleImport = (importedEntries) => persistEntries([...importedEntries, ...orderedEntries]);
  const handleClear = () => {
    const confirmed = window.confirm('Clear every journal entry stored on this device?');
    if (!confirmed) return;
    persistEntries([]);
  };

  return (
    <AppShell settings={settings} onQuickTheme={handleQuickTheme}>
      <CommandCenter entries={orderedEntries} settings={settings} />

      <div className="range-bar glass-panel" id="dashboard">
        <div>
          <p className="eyebrow">Dashboard range</p>
          <strong>{range === 'all' ? 'All entries' : `Last ${range} days`}</strong>
        </div>
        <div className="segmented-control" aria-label="Dashboard range">
          {[['7', '7D'], ['30', '30D'], ['90', '90D'], ['all', 'All']].map(([value, label]) => (
            <button key={value} type="button" className={range === value ? 'active' : ''} onClick={() => setRange(value)}>{label}</button>
          ))}
        </div>
      </div>

      <div className="page-stack" id="journal-entry">
        <section className="page-section">
          <div className="section-header">
            <h2>Journal Studio</h2>
            <p>Capture the day with context.</p>
          </div>
          <EntryComposer onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
          {entries.length === 0 && <EmptyState onAddSamples={handleAddSamples} />}
          {entries.length > 0 && (
            <EntriesList
              entries={filteredEntries}
              allEntries={rangeEntries}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              query={query}
              onQueryChange={setQuery}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
              privacyMode={settings.privacyMode}
            />
          )}
        </section>

        {entries.length > 0 && (
          <>
            <section className="page-section" id="patterns">
              <div className="section-header">
                <h2>Patterns & Insights</h2>
                <p>AI-driven synthesis of your entries.</p>
              </div>
              <div className="module-grid">
                <InsightPanel entries={activeEntries} />
                <CoachDeck entries={orderedEntries} />
                <PatternLab entries={activeEntries} />
                <WeeklyReview entries={activeEntries} />
              </div>
            </section>

            <section className="page-section">
              <div className="section-header">
                <h2>Metrics & Goals</h2>
                <p>Your emotional baseline over time.</p>
              </div>
              <StatCards entries={orderedEntries} rangeEntries={rangeEntries} />
              <div className="module-grid" style={{ marginTop: '1.5rem' }}>
                <GoalPanel entries={orderedEntries} settings={settings} />
                <CalendarHeatmap entries={orderedEntries} />
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <ChartPanel entries={activeEntries} />
              </div>
            </section>
          </>
        )}

        <section className="page-section" id="settings">
          <div className="section-header">
            <h2>System & Data</h2>
            <p>Manage your experience.</p>
          </div>
          <div className="module-grid">
            <SettingsPanel settings={settings} onChange={handleSettingsChange} />
            <DataControls entries={orderedEntries} onClear={handleClear} onImport={handleImport} onAddSamples={handleAddSamples} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
