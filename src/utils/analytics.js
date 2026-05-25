import { addDays, dateKey, daysBetween, formatCompactDate, formatWeekday } from './date.js';

export const moodLabels = ['Bright', 'Settled', 'Mixed', 'Heavy', 'Low'];
export const emotionOptions = ['Calm', 'Grateful', 'Hopeful', 'Proud', 'Focused', 'Loved', 'Overwhelmed', 'Anxious', 'Sad', 'Lonely', 'Angry', 'Numb', 'Tired', 'Stuck'];
export const activityOptions = ['Walk', 'Exercise', 'Deep work', 'Friends', 'Family', 'Sleep', 'Meditation', 'Nature', 'Music', 'Study', 'Work', 'Screen time'];

export function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : min));
}

function cleanList(value, fallback = [], max = 6) {
  if (!Array.isArray(value)) return fallback;
  const seen = new Set();
  const items = value
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max);
  return items.length ? items : fallback;
}

export function labelFromScore(score) {
  if (score >= 82) return 'Bright';
  if (score >= 68) return 'Settled';
  if (score >= 52) return 'Mixed';
  if (score >= 36) return 'Heavy';
  return 'Low';
}

export function sentimentFromScore(score) {
  if (score >= 78) return 'Positive';
  if (score >= 56) return 'Neutral-positive';
  if (score >= 42) return 'Mixed';
  return 'Tender';
}

export function defaultAction(score) {
  if (score >= 75) return 'Protect one thing that helped today and repeat it before noon tomorrow.';
  if (score >= 52) return 'Choose one visible next step, then stop after the first clean movement.';
  return 'Lower the bar for the next hour: water, food, breath, and one safe point of support.';
}

export function defaultQuestion(score) {
  if (score >= 75) return 'What made today feel more workable, and how can you protect it?';
  if (score >= 52) return 'What is one thing you can name clearly without fixing everything?';
  return 'What would feel 5% safer, softer, or more supported right now?';
}

export function inferNeeds(score, checkin = {}) {
  const needs = [];
  if (clamp(checkin.stress ?? 45) > 65) needs.push('Decompression');
  if (clamp(checkin.energy ?? 55) < 42) needs.push('Rest');
  if (clamp(checkin.focus ?? 55) < 42) needs.push('Clarity');
  if (clamp(checkin.sleep ?? 60) < 42) needs.push('Recovery');
  if (score >= 72) needs.push('Maintenance');
  return needs.length ? needs.slice(0, 4) : ['Reflection'];
}

export function recoveryScore(entry) {
  if (!entry) return 0;
  const sleep = clamp(entry.checkin?.sleep ?? entry.sleep ?? 60);
  const social = clamp(entry.checkin?.social ?? entry.social ?? 55);
  const body = clamp(entry.checkin?.body ?? entry.body ?? entry.energy ?? 55);
  return Math.round(clamp(entry.score * 0.32 + entry.energy * 0.18 + entry.clarity * 0.18 + sleep * 0.16 + social * 0.08 + body * 0.08 - entry.stress * 0.18 + 18));
}

export function strainScore(entry) {
  if (!entry) return 0;
  const lowEnergy = 100 - clamp(entry.energy ?? 55);
  const lowSleep = 100 - clamp(entry.checkin?.sleep ?? 60);
  const lowClarity = 100 - clamp(entry.clarity ?? 55);
  return Math.round(clamp(entry.stress * 0.46 + lowEnergy * 0.22 + lowSleep * 0.18 + lowClarity * 0.14));
}

export function readinessScore(entries) {
  if (!entries.length) return 0;
  const recent = entries.slice(0, Math.min(entries.length, 5));
  return Math.round(recent.reduce((sum, entry) => sum + recoveryScore(entry), 0) / recent.length);
}

export function normalizeEntry(entry = {}) {
  const score = Math.round(clamp(entry.score ?? 50));
  const checkin = {
    energy: Math.round(clamp(entry.checkin?.energy ?? entry.energy ?? 55)),
    stress: Math.round(clamp(entry.checkin?.stress ?? entry.stress ?? 45)),
    sleep: Math.round(clamp(entry.checkin?.sleep ?? entry.sleep ?? 60)),
    focus: Math.round(clamp(entry.checkin?.focus ?? entry.clarity ?? 55)),
    social: Math.round(clamp(entry.checkin?.social ?? entry.social ?? 55)),
    body: Math.round(clamp(entry.checkin?.body ?? entry.body ?? 55))
  };
  const normalized = {
    ...entry,
    score,
    label: moodLabels.includes(entry.label) ? entry.label : labelFromScore(score),
    insight: entry.insight || 'A saved reflection from your journal.',
    themes: cleanList(entry.themes, ['Reflection'], 6),
    emotions: cleanList(entry.emotions, entry.emotion ? [entry.emotion] : [], 8),
    activities: cleanList(entry.activities, [], 8),
    triggers: cleanList(entry.triggers, [], 6),
    tags: cleanList(entry.tags, [], 8),
    source: entry.source || 'Local fallback',
    sentiment: entry.sentiment || sentimentFromScore(score),
    energy: Math.round(clamp(entry.energy ?? checkin.energy)),
    stress: Math.round(clamp(entry.stress ?? checkin.stress)),
    clarity: Math.round(clamp(entry.clarity ?? checkin.focus)),
    needs: cleanList(entry.needs, inferNeeds(score, checkin), 5),
    suggestedAction: entry.suggestedAction || entry.action || defaultAction(score),
    reflectionQuestion: entry.reflectionQuestion || defaultQuestion(score),
    reframe: entry.reframe || 'This feeling is information, not a final verdict.',
    affirmation: entry.affirmation || 'You can take the next step without solving the whole day.',
    microPlan: cleanList(entry.microPlan, [defaultAction(score)], 4),
    riskLevel: entry.riskLevel || 'normal',
    confidence: Math.round(clamp(entry.confidence ?? 78)),
    checkin,
    favorite: Boolean(entry.favorite),
    createdAt: entry.createdAt || new Date().toISOString()
  };
  normalized.recovery = recoveryScore(normalized);
  normalized.strain = strainScore(normalized);
  return normalized;
}

export function sortEntries(entries) {
  return [...entries].map(normalizeEntry).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function filterByRange(entries, range) {
  if (range === 'all') return entries;
  const days = Number(range);
  if (!Number.isFinite(days)) return entries;
  const cutoff = addDays(new Date(), -days + 1);
  return entries.filter((entry) => new Date(entry.createdAt) >= new Date(dateKey(cutoff)));
}

export function average(entries, field = 'score') {
  if (!entries.length) return 0;
  return Math.round(entries.reduce((sum, entry) => sum + clamp(entry[field] ?? 0), 0) / entries.length);
}

export function median(entries, field = 'score') {
  if (!entries.length) return 0;
  const values = entries.map((entry) => clamp(entry[field] ?? 0)).sort((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  return Math.round(values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2);
}

export function standardDeviation(entries, field = 'score') {
  if (entries.length < 2) return 0;
  const mean = average(entries, field);
  const variance = entries.reduce((sum, entry) => sum + (clamp(entry[field]) - mean) ** 2, 0) / entries.length;
  return Math.round(Math.sqrt(variance));
}

export function currentStreak(entries) {
  if (!entries.length) return 0;
  const keys = new Set(entries.map((entry) => dateKey(entry.createdAt)));
  let cursor = new Date();
  let streak = 0;
  while (keys.has(dateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  if (streak > 0) return streak;

  const latest = new Date(entries[0].createdAt);
  cursor = latest;
  while (keys.has(dateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(entries) {
  if (!entries.length) return 0;
  const keys = [...new Set(entries.map((entry) => dateKey(entry.createdAt)))].sort();
  let best = 1;
  let current = 1;
  for (let index = 1; index < keys.length; index += 1) {
    const gap = daysBetween(keys[index - 1], keys[index]);
    if (gap === 1) current += 1;
    else current = 1;
    best = Math.max(best, current);
  }
  return best;
}

export function labelDistribution(entries) {
  return moodLabels.map((label) => ({
    label,
    value: entries.filter((entry) => entry.label === label).length
  })).filter((item) => item.value > 0);
}

export function countList(entries, field, limit = 8) {
  const counts = entries.reduce((map, entry) => {
    cleanList(entry[field], [], 20).forEach((item) => {
      map[item] = (map[item] || 0) + 1;
    });
    return map;
  }, {});
  return Object.entries(counts)
    .map(([name, count]) => ({ name, theme: name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function topThemes(entries, limit = 5) {
  return countList(entries, 'themes', limit).map((item) => ({ theme: item.name, count: item.count }));
}

export function chartRows(entries) {
  return [...entries]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((entry, index, rows) => {
      const window = rows.slice(Math.max(0, index - 2), index + 1);
      return {
        date: formatCompactDate(entry.createdAt),
        day: formatWeekday(entry.createdAt),
        score: entry.score,
        energy: entry.energy,
        stress: entry.stress,
        clarity: entry.clarity,
        recovery: recoveryScore(entry),
        strain: strainScore(entry),
        sleep: entry.checkin?.sleep ?? 60,
        focus: entry.checkin?.focus ?? entry.clarity,
        movingAverage: Math.round(window.reduce((sum, row) => sum + row.score, 0) / window.length),
        label: entry.label,
        themes: entry.themes?.join(', '),
        source: entry.source
      };
    });
}

export function calendarRows(entries, length = 84) {
  const buckets = entries.reduce((map, entry) => {
    const key = dateKey(entry.createdAt);
    if (!map[key]) map[key] = [];
    map[key].push(entry.score);
    return map;
  }, {});

  return Array.from({ length }, (_, index) => {
    const date = addDays(new Date(), index - length + 1);
    const key = dateKey(date);
    const scores = buckets[key] || [];
    const score = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
    return {
      key,
      label: `${formatCompactDate(date)}${score === null ? '' : ` · ${score}/100`}`,
      score,
      count: scores.length,
      day: formatWeekday(date).slice(0, 1)
    };
  });
}

export function weekdayAverages(entries) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days.map((day, index) => {
    const items = entries.filter((entry) => new Date(entry.createdAt).getDay() === index);
    return {
      day,
      mood: average(items),
      stress: average(items, 'stress'),
      count: items.length
    };
  });
}

function correlation(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return 0;
  const xMean = xs.reduce((sum, value) => sum + value, 0) / n;
  const yMean = ys.reduce((sum, value) => sum + value, 0) / n;
  let numerator = 0;
  let xDen = 0;
  let yDen = 0;
  for (let index = 0; index < n; index += 1) {
    const x = xs[index] - xMean;
    const y = ys[index] - yMean;
    numerator += x * y;
    xDen += x * x;
    yDen += y * y;
  }
  if (!xDen || !yDen) return 0;
  return numerator / Math.sqrt(xDen * yDen);
}

export function signalCorrelations(entries) {
  const sorted = [...entries].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const mood = sorted.map((entry) => entry.score);
  return [
    ['Energy', sorted.map((entry) => entry.energy)],
    ['Low stress', sorted.map((entry) => 100 - entry.stress)],
    ['Clarity', sorted.map((entry) => entry.clarity)],
    ['Sleep', sorted.map((entry) => entry.checkin?.sleep ?? 60)],
    ['Body', sorted.map((entry) => entry.checkin?.body ?? 55)],
    ['Social', sorted.map((entry) => entry.checkin?.social ?? 55)]
  ].map(([signal, values]) => ({
    signal,
    value: Number(correlation(values, mood).toFixed(2)),
    strength: Math.round(Math.abs(correlation(values, mood)) * 100)
  })).sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}

export function goalProgress(entries, weeklyGoal = 5) {
  const thisWeek = filterByRange(entries, 7);
  const days = new Set(thisWeek.map((entry) => dateKey(entry.createdAt))).size;
  const goal = Math.max(1, Number(weeklyGoal) || 5);
  return {
    goal,
    days,
    percent: Math.min(100, Math.round((days / goal) * 100)),
    remaining: Math.max(0, goal - days)
  };
}

export function bestDay(entries) {
  const rows = weekdayAverages(entries).filter((row) => row.count > 0);
  return rows.sort((a, b) => b.mood - a.mood)[0] || { day: '—', mood: 0, count: 0 };
}

export function patternSummary(entries) {
  if (!entries.length) {
    return {
      headline: 'Start with one honest entry.',
      detail: 'Your journal becomes more useful after a few check-ins.',
      actions: ['Write one paragraph about what feels most present today.'],
      protect: 'A tiny routine: same place, same time, one paragraph.',
      change: 'Do not wait for the perfect mood to journal.',
      experiment: 'Try a two-minute check-in after your next transition.'
    };
  }

  const recent = filterByRange(entries, 7);
  const active = recent.length ? recent : entries;
  const avg = average(active);
  const volatility = standardDeviation(active);
  const themes = topThemes(active, 3);
  const latest = entries[0];
  const direction = entries.length > 1 ? latest.score - entries[1].score : 0;
  const readiness = readinessScore(active);

  const headline = readiness >= 75
    ? 'Your recent baseline looks resourced.'
    : readiness >= 55
      ? 'Your system is workable, but wants cleaner recovery.'
      : 'Your recent entries are asking for a softer operating mode.';

  const detailParts = [`Average mood ${avg}/100`, `readiness ${readiness}/100`];
  if (Math.abs(direction) >= 6) detailParts.push(`latest change ${direction > 0 ? '+' : ''}${direction}`);
  detailParts.push(volatility >= 18 ? 'volatility is noticeable' : 'emotional range is relatively steady');
  if (themes.length) detailParts.push(`top driver ${themes[0].theme}`);

  const actions = [];
  if (latest.stress >= 68) actions.push('Schedule a decompression block before the next demanding task.');
  if (latest.energy <= 42) actions.push('Prioritize a low-friction reset: hydration, food, sleep, or a short walk.');
  if (latest.clarity <= 45) actions.push('Write tomorrow’s first task as a single verb-led sentence.');
  if (themes[0]?.theme) actions.push(`Name what ${themes[0].theme.toLowerCase()} needs from you next.`);
  if (!actions.length) actions.push('Keep the routine light: repeat one helpful pattern from the latest good moment.');

  return {
    headline,
    detail: `${detailParts.join(' · ')}.`,
    actions: actions.slice(0, 3),
    protect: latest.score >= 68 ? latest.suggestedAction : 'Protect one small source of energy before taking on more input.',
    change: latest.stress >= 65 ? 'Reduce one source of friction instead of adding another productivity rule.' : 'Avoid over-optimizing. Let the pattern show itself over several entries.',
    experiment: latest.reflectionQuestion || defaultQuestion(latest.score)
  };
}

export function weeklyReview(entries) {
  const week = filterByRange(entries, 7);
  const active = week.length ? week : entries.slice(0, 7);
  const themes = topThemes(active, 3);
  const emotions = countList(active, 'emotions', 5);
  const correlations = signalCorrelations(active);
  const avg = average(active);
  const stress = average(active, 'stress');
  const readiness = readinessScore(active);
  const high = active.reduce((best, entry) => (!best || entry.score > best.score ? entry : best), null);
  const low = active.reduce((worst, entry) => (!worst || entry.score < worst.score ? entry : worst), null);

  return {
    title: active.length ? 'This week in plain language' : 'Your weekly review will appear here',
    summary: active.length
      ? `Mood averaged ${avg}/100 with stress around ${stress}/100 and readiness at ${readiness}/100.`
      : 'Add entries across the week to generate a useful review.',
    wins: [
      high ? `Best signal: ${high.label} day at ${high.score}/100.` : 'No high signal yet.',
      themes[0] ? `Most repeated theme: ${themes[0].theme}.` : 'Themes will appear as you write.',
      emotions[0] ? `Most present emotion: ${emotions[0].name}.` : 'Emotion tags will sharpen the report.'
    ],
    watchouts: [
      low && low.stress >= 60 ? `Stress peaked around a ${low.label.toLowerCase()} entry.` : 'Watch for small stress buildup before it becomes the whole day.',
      correlations[0] ? `${correlations[0].signal} is currently the strongest mood-linked signal.` : 'Signal links need at least three entries.',
      average(active, 'energy') < 50 ? 'Energy may be the bottleneck this week.' : 'Energy is not the main bottleneck right now.'
    ],
    nextWeek: [
      'Pick one recurring check-in time.',
      themes[0] ? `Plan one recovery action around ${themes[0].theme.toLowerCase()}.` : 'Tag emotions and activities for richer insights.',
      'Keep the next action small enough to do on a low-energy day.'
    ]
  };
}
