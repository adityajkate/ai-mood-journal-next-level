import { normalizeEntry, sortEntries, weeklyReview } from '../utils/analytics.js';

const ENTRIES_KEY = 'stillpoint:mood-entries:v3';
const LEGACY_KEYS = ['stillpoint:mood-entries:v2', 'stillpoint:mood-entries:v1'];
const SETTINGS_KEY = 'stillpoint:nvidia-settings:v3';
const LEGACY_SETTINGS_KEYS = ['stillpoint:nvidia-settings:v2', 'stillpoint:nvidia-settings:v1'];
const DRAFT_KEY = 'stillpoint:journal-draft:v2';
const LEGACY_DRAFT_KEY = 'stillpoint:journal-draft:v1';

export const defaultSettings = {
  apiKey: '',
  model: 'meta/llama-3.3-70b-instruct',
  baseUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
  theme: 'system',
  privacyMode: false,
  density: 'comfortable',
  coachMode: 'balanced',
  weeklyGoal: 5,
  dailyReminder: '20:30',
  accent: 'ember'
};

function safeJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function firstAvailableKey(primary, legacyKeys) {
  const keys = [primary, ...legacyKeys];
  for (const key of keys) {
    const value = localStorage.getItem(key);
    if (value) return value;
  }
  return null;
}

export function loadEntries() {
  try {
    const raw = firstAvailableKey(ENTRIES_KEY, LEGACY_KEYS);
    const parsed = safeJson(raw, []);
    if (!Array.isArray(parsed)) return [];
    return sortEntries(parsed.map(normalizeEntry));
  } catch (error) {
    console.warn('Could not load mood entries:', error);
    return [];
  }
}

export function saveEntries(entries) {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(sortEntries(entries)));
}

export function loadSettings() {
  try {
    const raw = firstAvailableKey(SETTINGS_KEY, LEGACY_SETTINGS_KEYS);
    const parsed = safeJson(raw, {});
    return { ...defaultSettings, ...parsed };
  } catch (error) {
    console.warn('Could not load settings:', error);
    return defaultSettings;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...defaultSettings, ...settings }));
}

export function loadDraft() {
  return localStorage.getItem(DRAFT_KEY) || localStorage.getItem(LEGACY_DRAFT_KEY) || '';
}

export function saveDraft(text) {
  if (text?.trim()) localStorage.setItem(DRAFT_KEY, text);
  else localStorage.removeItem(DRAFT_KEY);
}

function downloadFile({ content, filename, type }) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function exportEntries(entries) {
  const payload = JSON.stringify(sortEntries(entries), null, 2);
  downloadFile({
    content: payload,
    type: 'application/json',
    filename: `stillpoint-mood-journal-${new Date().toISOString().slice(0, 10)}.json`
  });
}

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function exportCsv(entries) {
  const rows = sortEntries(entries).map((entry) => [
    entry.createdAt,
    entry.score,
    entry.label,
    entry.energy,
    entry.stress,
    entry.clarity,
    entry.recovery,
    entry.strain,
    entry.checkin?.sleep,
    entry.checkin?.focus,
    entry.checkin?.social,
    entry.checkin?.body,
    entry.themes?.join('; '),
    entry.emotions?.join('; '),
    entry.activities?.join('; '),
    entry.triggers?.join('; '),
    entry.needs?.join('; '),
    entry.insight,
    entry.reframe,
    entry.suggestedAction,
    entry.reflectionQuestion,
    entry.affirmation,
    entry.text,
    entry.source
  ]);

  const header = [
    'createdAt',
    'score',
    'label',
    'energy',
    'stress',
    'clarity',
    'recovery',
    'strain',
    'sleep',
    'focus',
    'social',
    'body',
    'themes',
    'emotions',
    'activities',
    'triggers',
    'needs',
    'insight',
    'reframe',
    'suggestedAction',
    'reflectionQuestion',
    'affirmation',
    'text',
    'source'
  ];

  const content = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  downloadFile({
    content,
    type: 'text/csv;charset=utf-8',
    filename: `stillpoint-mood-journal-${new Date().toISOString().slice(0, 10)}.csv`
  });
}

export function exportWeeklyReview(entries) {
  const review = weeklyReview(sortEntries(entries));
  const content = [
    `# ${review.title}`,
    '',
    review.summary,
    '',
    '## Wins',
    ...review.wins.map((item) => `- ${item}`),
    '',
    '## Watchouts',
    ...review.watchouts.map((item) => `- ${item}`),
    '',
    '## Next week',
    ...review.nextWeek.map((item) => `- ${item}`),
    '',
    '_Generated locally from journal data. Not medical advice._'
  ].join('\n');
  downloadFile({
    content,
    type: 'text/markdown;charset=utf-8',
    filename: `stillpoint-weekly-review-${new Date().toISOString().slice(0, 10)}.md`
  });
}

export async function importEntriesFromFile(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const entries = Array.isArray(parsed) ? parsed : parsed.entries;
  if (!Array.isArray(entries)) throw new Error('The selected file does not contain a journal entry array.');
  return sortEntries(entries.map(normalizeEntry));
}
