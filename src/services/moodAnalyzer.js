import {
  clamp,
  defaultAction,
  defaultQuestion,
  inferNeeds,
  labelFromScore,
  recoveryScore,
  sentimentFromScore,
  strainScore
} from '../utils/analytics.js';

const emotionLexicon = {
  joy: ['happy', 'grateful', 'excited', 'calm', 'peaceful', 'hopeful', 'good', 'great', 'proud', 'love', 'relieved', 'balanced', 'content', 'optimistic', 'seen', 'connected', 'safe', 'inspired'],
  stress: ['stress', 'stressed', 'overwhelmed', 'pressure', 'busy', 'deadline', 'worried', 'anxious', 'tired', 'exhausted', 'drained', 'burnout', 'panic', 'rushed', 'too much', 'tense'],
  sadness: ['sad', 'lonely', 'empty', 'hurt', 'cry', 'lost', 'grief', 'heavy', 'down', 'depressed', 'hopeless', 'numb', 'isolated'],
  anger: ['angry', 'frustrated', 'annoyed', 'irritated', 'mad', 'resentful', 'unfair', 'disrespected'],
  clarity: ['clear', 'focused', 'productive', 'motivated', 'steady', 'confident', 'grounded', 'present', 'organized', 'decided'],
  care: ['walk', 'sleep', 'rest', 'breathe', 'breathing', 'exercise', 'therapy', 'journal', 'meditate', 'food', 'water', 'music', 'nature']
};

const themeRules = [
  ['Workload', /(work|boss|meeting|deadline|project|client|job|school|study|exam|class|presentation)/],
  ['Relationships', /(friend|family|partner|relationship|mother|father|kid|child|colleague|team|date|dinner)/],
  ['Body', /(sleep|tired|energy|body|sick|headache|exercise|walk|food|hungry|pain|rest)/],
  ['Money', /(money|bill|rent|debt|buy|budget|salary|invoice|expense)/],
  ['Direction', /(future|plan|goal|change|stuck|decision|direction|career|purpose)/],
  ['Focus', /(focus|phone|tabs|screen|scroll|noise|attention|distract)/],
  ['Support', /(alone|support|seen|understood|miss|connection|help|listen)/],
  ['Home', /(home|room|house|clean|mess|chores|kitchen|laundry)/]
];

const emotionRules = [
  ['Grateful', /(grateful|thankful|appreciate|lucky|blessed)/],
  ['Hopeful', /(hope|hopeful|optimistic|possible|better)/],
  ['Proud', /(proud|finished|completed|won|progress|achieved)/],
  ['Calm', /(calm|peaceful|settled|grounded|relaxed)/],
  ['Overwhelmed', /(overwhelm|too much|pressure|swamped|buried)/],
  ['Anxious', /(anxious|worry|worried|nervous|panic|uncertain)/],
  ['Sad', /(sad|cry|hurt|grief|heavy|down)/],
  ['Lonely', /(lonely|alone|isolated|unseen|miss)/],
  ['Angry', /(angry|frustrated|annoyed|mad|resentful)/],
  ['Tired', /(tired|exhausted|drained|sleepy|fatigue)/]
];

function countTerms(normalized, terms) {
  return terms.reduce((total, term) => total + (normalized.includes(term) ? 1 : 0), 0);
}

function scoreText(text, checkin = {}, metadata = {}) {
  const normalized = text.toLowerCase();
  const words = normalized.match(/[a-z']+/g) ?? [];
  const counts = Object.fromEntries(
    Object.entries(emotionLexicon).map(([category, terms]) => [category, countTerms(normalized, terms)])
  );

  const positive = counts.joy * 1.35 + counts.clarity * 1.15 + counts.care * 0.55;
  const negative = counts.stress * 1.08 + counts.sadness * 1.22 + counts.anger * 0.96;
  const context = (clamp(checkin.energy ?? 55) - 55) * 0.14
    + (55 - clamp(checkin.stress ?? 45)) * 0.18
    + (clamp(checkin.sleep ?? 60) - 60) * 0.08
    + (clamp(checkin.focus ?? 55) - 55) * 0.08
    + (clamp(checkin.social ?? 55) - 55) * 0.05
    + (clamp(checkin.body ?? 55) - 55) * 0.05;
  const tagBoost = (metadata?.emotions || []).some((emotion) => /grateful|calm|hopeful|proud|focused|loved/i.test(emotion)) ? 3 : 0;
  const tagDrag = (metadata?.emotions || []).some((emotion) => /overwhelmed|anxious|sad|lonely|angry|numb|stuck/i.test(emotion)) ? 5 : 0;
  const lengthBoost = Math.min(words.length / 110, 1) * 4;
  const raw = 56 + (positive - negative) * 8.4 + context + tagBoost - tagDrag + lengthBoost;
  return Math.max(8, Math.min(96, Math.round(raw)));
}

function inferFromRules(text, rules, fallback, max = 5) {
  const normalized = text.toLowerCase();
  const items = rules.filter(([, regex]) => regex.test(normalized)).map(([label]) => label);
  return items.length ? items.slice(0, max) : fallback;
}

function inferTriggers(text, checkin = {}) {
  const normalized = text.toLowerCase();
  const triggers = [];
  if (/(deadline|meeting|presentation|email|client|exam|assignment)/.test(normalized)) triggers.push('Time pressure');
  if (/(argument|fight|conflict|ignored|disrespected)/.test(normalized)) triggers.push('Interpersonal friction');
  if (/(money|bill|debt|rent|salary)/.test(normalized)) triggers.push('Financial load');
  if (/(tired|exhausted|sick|pain|sleep)/.test(normalized) || checkin.sleep < 45) triggers.push('Low recovery');
  if (/(scroll|phone|screen|noise|tabs)/.test(normalized)) triggers.push('Attention overload');
  if (checkin.stress > 70) triggers.push('High stress load');
  return triggers.length ? triggers.slice(0, 5) : ['No strong trigger detected'];
}

function toneSentence(text, score, checkin) {
  const normalized = text.toLowerCase();
  if (score >= 78) return 'The tone feels resourced and forward-moving, with signs of emotional space.';
  if (checkin?.stress >= 70 || normalized.includes('overwhelm') || normalized.includes('stress')) return 'The strongest signal is pressure building faster than recovery.';
  if (checkin?.energy <= 35 || normalized.includes('exhausted') || normalized.includes('drained')) return 'Low energy is shaping how the day is being interpreted.';
  if (normalized.includes('sad') || normalized.includes('lonely') || normalized.includes('empty')) return 'The entry carries a tender tone that may need gentleness before problem-solving.';
  if (normalized.includes('angry') || normalized.includes('frustrated')) return 'Frustration may be pointing toward a crossed boundary or an unmet need.';
  return 'The mood feels layered rather than one-dimensional.';
}

function modeAction(mode, score) {
  if (mode === 'direct') return score >= 55 ? 'Pick the one action with the highest leverage and calendar it now.' : 'Cancel one non-essential demand and do the smallest recovery action first.';
  if (mode === 'reflective') return 'Write one sentence that starts with “What this feeling may be protecting is…”';
  if (mode === 'gentle') return 'Give yourself a smaller next step than your pressure is demanding.';
  return defaultAction(score);
}

function riskLevel(text, score, checkin = {}) {
  const normalized = text.toLowerCase();
  if (/(kill myself|end my life|suicide|self harm|hurt myself)/.test(normalized)) return 'support';
  if (score < 28 || checkin.stress > 86) return 'elevated';
  return 'normal';
}

function fallbackInsight(text, score, checkin = {}, metadata = {}, settings = {}) {
  const label = labelFromScore(score);
  const energy = Math.round(clamp(checkin.energy ?? (score + 8)));
  const stress = Math.round(clamp(checkin.stress ?? (100 - score + 8)));
  const clarity = Math.round(clamp(checkin.focus ?? (score - stress * 0.15 + 18)));
  const fullCheckin = { ...checkin, energy, stress, focus: clarity };
  const themes = inferFromRules(text, themeRules, ['Reflection'], 5);
  const emotions = [
    ...(metadata.emotions || []),
    ...inferFromRules(text, emotionRules, score >= 65 ? ['Calm'] : ['Mixed'], 4)
  ].filter(Boolean).filter((value, index, array) => array.indexOf(value) === index).slice(0, 6);
  const needs = inferNeeds(score, fullCheckin);
  const tone = toneSentence(text, score, fullCheckin);
  const suggestedAction = modeAction(settings.coachMode, score);
  const microPlan = score >= 65
    ? ['Name one pattern worth repeating.', 'Schedule a 10-minute protection block.', 'Send one appreciative or clarifying message.']
    : ['Drink water or eat something simple.', 'Remove one source of input for ten minutes.', 'Write the first next step in seven words or fewer.'];

  const result = {
    score,
    label,
    insight: `${tone} Overall, this reads as a ${label.toLowerCase()} day with ${themes[0].toLowerCase()} as a likely driver.`,
    themes,
    emotions,
    sentiment: sentimentFromScore(score),
    energy,
    stress,
    clarity,
    needs,
    triggers: inferTriggers(text, fullCheckin),
    suggestedAction,
    reflectionQuestion: defaultQuestion(score),
    reframe: score < 48
      ? 'This is a signal to reduce load before judging yourself.'
      : 'This mood contains usable information about what supports you.',
    affirmation: score < 48
      ? 'A difficult day still counts as data, and data can guide gentler choices.'
      : 'You are allowed to protect what is working.',
    microPlan,
    riskLevel: riskLevel(text, score, fullCheckin),
    confidence: Math.round(clamp(70 + Math.min(text.length / 15, 18) + (metadata.emotions?.length ? 6 : 0))),
    source: 'Local fallback'
  };
  result.recovery = recoveryScore({ ...result, checkin: fullCheckin });
  result.strain = strainScore({ ...result, checkin: fullCheckin });
  return result;
}

function extractJson(text) {
  if (!text) throw new Error('Empty model response');
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced || text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('Model did not return JSON');
  return JSON.parse(candidate.slice(start, end + 1));
}

function cleanArray(value, fallback, max = 5) {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .filter((item, index, array) => array.findIndex((value) => value.toLowerCase() === item.toLowerCase()) === index)
    .slice(0, max);
  return items.length ? items : fallback;
}

export async function analyzeMood({ text, checkin = {}, metadata = {}, settings }) {
  const fallbackScore = scoreText(text, checkin, metadata);
  const fallback = fallbackInsight(text, fallbackScore, checkin, metadata, settings);

  if (!settings?.apiKey?.trim()) {
    await new Promise((resolve) => setTimeout(resolve, 420));
    return fallback;
  }

  const systemPrompt = `You are a premium mood journaling analysis engine for a local-first wellness app. Return only valid compact JSON.
Schema: {"score": number, "label": string, "insight": string, "themes": string[], "emotions": string[], "sentiment": string, "energy": number, "stress": number, "clarity": number, "needs": string[], "triggers": string[], "suggestedAction": string, "reflectionQuestion": string, "reframe": string, "affirmation": string, "microPlan": string[], "riskLevel": string, "confidence": number}.
Rules: score, energy, stress, clarity, confidence are 0-100. label must be Bright, Settled, Mixed, Heavy, or Low. riskLevel must be normal, elevated, or support. insight <= 42 words. suggestedAction <= 22 words. reflectionQuestion <= 18 words. reframe <= 20 words. affirmation <= 18 words. microPlan has exactly 3 practical steps. Use non-clinical, grounded, calm language. Do not diagnose. Do not mention AI. If self-harm language appears, set riskLevel support and suggest immediate human support in suggestedAction.`;

  const userPrompt = `Journal entry:\n${text}\n\nSelf check-in: energy ${checkin.energy}/100, stress ${checkin.stress}/100, sleep ${checkin.sleep}/100, focus ${checkin.focus}/100, social ${checkin.social}/100, body ${checkin.body}/100. User-selected emotions: ${(metadata.emotions || []).join(', ') || 'none'}. Activities: ${(metadata.activities || []).join(', ') || 'none'}. Tags: ${(metadata.tags || []).join(', ') || 'none'}. Preferred coaching mode: ${settings?.coachMode || 'balanced'}. Return JSON only.`;

  try {
    const response = await fetch(settings.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`
      },
      body: JSON.stringify({
        model: settings.model || 'meta/llama-3.3-70b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.24,
        top_p: 0.82,
        max_tokens: 520
      })
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `NVIDIA request failed with ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content ?? '';
    const parsed = extractJson(content);
    const score = Math.round(clamp(parsed.score ?? fallback.score));
    const energy = Math.round(clamp(parsed.energy ?? fallback.energy));
    const stress = Math.round(clamp(parsed.stress ?? fallback.stress));
    const clarity = Math.round(clamp(parsed.clarity ?? fallback.clarity));
    const label = ['Bright', 'Settled', 'Mixed', 'Heavy', 'Low'].includes(parsed.label) ? parsed.label : labelFromScore(score);
    const risk = ['normal', 'elevated', 'support'].includes(parsed.riskLevel) ? parsed.riskLevel : fallback.riskLevel;
    const result = {
      score,
      label,
      insight: String(parsed.insight || fallback.insight).slice(0, 360),
      themes: cleanArray(parsed.themes, fallback.themes, 6),
      emotions: cleanArray(parsed.emotions, fallback.emotions, 8),
      sentiment: String(parsed.sentiment || sentimentFromScore(score)).slice(0, 40),
      energy,
      stress,
      clarity,
      needs: cleanArray(parsed.needs, fallback.needs, 5),
      triggers: cleanArray(parsed.triggers, fallback.triggers, 6),
      suggestedAction: String(parsed.suggestedAction || defaultAction(score)).slice(0, 180),
      reflectionQuestion: String(parsed.reflectionQuestion || defaultQuestion(score)).slice(0, 160),
      reframe: String(parsed.reframe || fallback.reframe).slice(0, 180),
      affirmation: String(parsed.affirmation || fallback.affirmation).slice(0, 160),
      microPlan: cleanArray(parsed.microPlan, fallback.microPlan, 4),
      riskLevel: risk,
      confidence: Math.round(clamp(parsed.confidence ?? fallback.confidence)),
      source: 'NVIDIA NIM'
    };
    result.recovery = recoveryScore({ ...result, checkin });
    result.strain = strainScore({ ...result, checkin });
    return result;
  } catch (error) {
    console.warn('NVIDIA analysis failed, using local fallback:', error);
    return {
      ...fallback,
      source: 'Local fallback after API error'
    };
  }
}
