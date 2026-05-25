# Stillpoint OS — Next-Level AI Mood Journal

A premium, local-first mood journaling product built with React, NVIDIA NIM/OpenAI-compatible chat completions, Recharts, browser speech input, localStorage, and offline-ready PWA support.

## What is new in v3

- **Next-level app shell** with premium command-center dashboard
- **Daily check-in studio** with templates, emotion chips, activity chips, tags, and optional browser dictation
- **Six-signal context model**: energy, stress, sleep, focus, social connection, and body state
- **Deeper mood analysis**: score, label, themes, emotions, triggers, needs, confidence, recovery, strain, reframe, affirmation, and 3-step micro plan
- **AI coaching modes**: balanced, gentle, direct, and reflective
- **Pattern Lab** with mood-signal correlations, weekday rhythm, emotion cloud, triggers, and supportive activities
- **Recovery intelligence** with readiness, strain, recovery score, and protected-pattern suggestions
- **Weekly review generator** with markdown export
- **Goal system** with weekly consistency target and streaks
- **Advanced charts**: mood score, moving average, recovery vs strain, signal chart, mood mix, and radar compass
- **Twelve-week heatmap** for consistency and mood rhythm
- **Premium controls**: light/dark/system theme, accent palettes, privacy mode, compact density
- **Data vault**: JSON export/import, CSV export, markdown review export, sample data
- **Offline-ready PWA files** with service worker registration in production
- **No backend required** for local use; entries stay in browser localStorage

## Stack

- React 18
- Vite
- Recharts
- lucide-react
- localStorage
- Browser SpeechRecognition API when supported
- NVIDIA NIM OpenAI-compatible chat completions endpoint
- PWA manifest + service worker

## Getting started

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Production build

```bash
npm run build
npm run preview
```

## NVIDIA setup

The app works without an API key using the local fallback analyzer. To use NVIDIA NIM:

1. Open the app.
2. Go to **Control center**.
3. Paste your NVIDIA API key.
4. Keep or change the model name.
5. Save the connection.

Default endpoint:

```text
https://integrate.api.nvidia.com/v1/chat/completions
```

Default model:

```text
meta/llama-3.3-70b-instruct
```

For a public production launch, do not expose provider API keys in browser code. Put the model call behind your own server route or serverless function.

## Data model

Entries are stored locally with fields like:

```json
{
  "id": "...",
  "text": "Today felt...",
  "score": 74,
  "label": "Settled",
  "insight": "...",
  "themes": ["Workload", "Body"],
  "emotions": ["Calm", "Focused"],
  "activities": ["Walk", "Work"],
  "triggers": ["Time pressure"],
  "needs": ["Maintenance"],
  "energy": 68,
  "stress": 42,
  "clarity": 72,
  "recovery": 70,
  "strain": 38,
  "reframe": "...",
  "affirmation": "...",
  "microPlan": ["...", "...", "..."],
  "confidence": 84,
  "checkin": {
    "energy": 65,
    "stress": 45,
    "sleep": 60,
    "focus": 70,
    "social": 55,
    "body": 60
  },
  "favorite": false,
  "source": "NVIDIA NIM",
  "createdAt": "2026-05-25T12:00:00.000Z"
}
```

## Notes

Stillpoint OS is a wellness journaling interface, not a diagnosis tool or medical device. The insights are intentionally supportive, non-clinical, and practical. If an entry includes self-harm language, the app surfaces a safety-oriented support message, but it is not a substitute for immediate human help or emergency services.
