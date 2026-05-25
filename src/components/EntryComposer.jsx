import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Loader2, Mic, MicOff, PenLine, RefreshCcw, Sparkles, WandSparkles } from 'lucide-react';
import { loadDraft, saveDraft } from '../services/storage.js';
import { activityOptions, emotionOptions } from '../utils/analytics.js';

const prompts = [
  'What is the emotional headline of today, and what is underneath it?',
  'What gave you energy, what drained it, and what helped you recover?',
  'What do you wish someone understood about today?',
  'Where did you feel calm, tense, connected, or disconnected?',
  'What are you carrying that deserves a gentler pace?',
  'What small moment changed the tone of your day?',
  'What would tomorrow-you want today-you to notice?'
];

const templates = [
  { label: 'Deeper reflection', text: 'Today I felt... The strongest trigger was... What helped even slightly was... What I need next is...' },
  { label: 'Win + friction', text: 'One thing that worked today was... One thing that felt heavier than expected was... My next small move is...' },
  { label: 'Body scan', text: 'In my body I notice... My energy feels... The pace I need tonight is...' },
  { label: 'Gratitude', text: 'One thing I appreciate is... One person or moment that mattered was... I want to protect...' }
];

function Slider({ label, value, onChange, lowLabel, highLabel }) {
  return (
    <label className="signal-slider advanced-slider">
      <span>
        <strong>{label}</strong>
        <em>{value}</em>
      </span>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <small><span>{lowLabel}</span><span>{highLabel}</span></small>
    </label>
  );
}

function ChipPicker({ title, options, selected, onChange, limit = 6 }) {
  const toggle = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
      return;
    }
    onChange([...selected, value].slice(0, limit));
  };

  return (
    <div className="chip-picker">
      <div className="mini-heading"><Sparkles size={15} /><span>{title}</span><em>{selected.length}/{limit}</em></div>
      <div className="quick-phrase-row advanced-chips">
        {options.map((option) => (
          <button key={option} type="button" className={selected.includes(option) ? 'active' : ''} onClick={() => toggle(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function useSpeechInput(onTranscript) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  const toggle = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();
      if (transcript) onTranscript(transcript);
    };
    recognition.start();
  };

  return { listening, supported, toggle };
}

export function EntryComposer({ onAnalyze, isAnalyzing }) {
  const [text, setText] = useState(() => loadDraft());
  const [promptIndex, setPromptIndex] = useState(() => Math.floor(Math.random() * prompts.length));
  const [checkin, setCheckin] = useState({ energy: 55, stress: 45, sleep: 60, focus: 55, social: 55, body: 55 });
  const [emotions, setEmotions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tagText, setTagText] = useState('');
  const prompt = prompts[promptIndex];
  const wordCount = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);
  const characterCount = text.trim().length;
  const canSubmit = characterCount >= 12 && !isAnalyzing;
  const { listening, supported, toggle } = useSpeechInput((transcript) => {
    setText((current) => `${current}${current.trim() ? ' ' : ''}${transcript}`);
  });

  useEffect(() => {
    const id = window.setTimeout(() => saveDraft(text), 200);
    return () => window.clearTimeout(id);
  }, [text]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    const tags = tagText.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 8);
    await onAnalyze({ text: text.trim(), checkin, metadata: { emotions, activities, tags } });
    setText('');
    setEmotions([]);
    setActivities([]);
    setTagText('');
    saveDraft('');
  };

  const appendTemplate = (template) => {
    setText((current) => `${current}${current.trim() ? '\n\n' : ''}${template}`);
  };

  return (
    <section className="composer-card glass-panel advanced-composer" aria-labelledby="composer-title">
      <div className="section-heading composer-heading">
        <span className="icon-chip"><PenLine size={18} /></span>
        <div>
          <p className="eyebrow">Daily check-in studio</p>
          <h2 id="composer-title">Capture the day with context, not just text.</h2>
        </div>
        <div className="composer-actions-mini">
          {supported ? (
            <button className={`ghost-pill ${listening ? 'active' : ''}`} type="button" onClick={toggle}>
              {listening ? <MicOff size={15} /> : <Mic size={15} />} {listening ? 'Listening' : 'Dictate'}
            </button>
          ) : null}
          <button className="ghost-pill" type="button" onClick={() => setPromptIndex((value) => (value + 1) % prompts.length)}>
            <RefreshCcw size={15} /> Prompt
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="template-row" aria-label="Journal templates">
          {templates.map((template) => (
            <button key={template.label} type="button" onClick={() => appendTemplate(template.text)}>
              <WandSparkles size={14} /> {template.label}
            </button>
          ))}
        </div>

        <div className="composer-grid advanced-composer-grid">
          <div className="journal-input-wrap">
            <label className="sr-only" htmlFor="journal-entry">Write how you feel today</label>
            <textarea
              id="journal-entry"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={prompt}
              rows={10}
              disabled={isAnalyzing}
            />
            <label className="tag-field">
              <span>Custom tags</span>
              <input value={tagText} onChange={(event) => setTagText(event.target.value)} placeholder="e.g. launch, exams, family, sleep debt" />
            </label>
            <div className="composer-footer inline-footer">
              <span className={characterCount < 12 ? 'helper-text muted' : 'helper-text'}>
                {characterCount < 12 ? 'Write a little more to analyze.' : `${wordCount} words · draft autosaved · ${emotions.length + activities.length} context chips`}
              </span>
              <button className="primary-button" type="submit" disabled={!canSubmit}>
                {isAnalyzing ? <Loader2 className="spin" size={18} /> : <ChevronRight size={18} />}
                {isAnalyzing ? 'Building insight' : 'Analyze deeply'}
              </button>
            </div>
          </div>

          <aside className="checkin-panel advanced-checkin" aria-label="Self check-in signals">
            <div className="mini-heading">
              <Sparkles size={16} />
              <span>Six-signal check-in</span>
            </div>
            <Slider label="Energy" value={checkin.energy} onChange={(energy) => setCheckin((current) => ({ ...current, energy }))} lowLabel="Drained" highLabel="Charged" />
            <Slider label="Stress" value={checkin.stress} onChange={(stress) => setCheckin((current) => ({ ...current, stress }))} lowLabel="Calm" highLabel="Tense" />
            <Slider label="Sleep" value={checkin.sleep} onChange={(sleep) => setCheckin((current) => ({ ...current, sleep }))} lowLabel="Poor" highLabel="Rested" />
            <Slider label="Focus" value={checkin.focus} onChange={(focus) => setCheckin((current) => ({ ...current, focus }))} lowLabel="Scattered" highLabel="Clear" />
            <Slider label="Social" value={checkin.social} onChange={(social) => setCheckin((current) => ({ ...current, social }))} lowLabel="Isolated" highLabel="Connected" />
            <Slider label="Body" value={checkin.body} onChange={(body) => setCheckin((current) => ({ ...current, body }))} lowLabel="Heavy" highLabel="Good" />
          </aside>
        </div>

        <div className="context-grid">
          <ChipPicker title="Emotion layer" options={emotionOptions} selected={emotions} onChange={setEmotions} limit={6} />
          <ChipPicker title="What shaped the day" options={activityOptions} selected={activities} onChange={setActivities} limit={6} />
        </div>
      </form>
    </section>
  );
}
