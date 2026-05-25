import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  Radar,
  RadarChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Activity, BarChart3, Compass, HeartPulse, LineChart as LineChartIcon, Radar as RadarIcon } from 'lucide-react';
import { average, chartRows, labelDistribution } from '../utils/analytics.js';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      <span>{data.score ? `${data.score}/100 · ${data.label}` : `${payload[0].value}`}</span>
      {data.themes ? <small>{data.themes}</small> : null}
    </div>
  );
}

function RadarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <strong>{payload[0].payload.metric}</strong>
      <span>{payload[0].value}/100</span>
    </div>
  );
}

export function ChartPanel({ entries }) {
  const [mode, setMode] = useState('score');
  const data = useMemo(() => chartRows(entries), [entries]);
  const distribution = useMemo(() => labelDistribution(entries), [entries]);
  const radar = useMemo(() => ([
    { metric: 'Mood', value: average(entries, 'score') },
    { metric: 'Energy', value: average(entries, 'energy') },
    { metric: 'Clarity', value: average(entries, 'clarity') },
    { metric: 'Recovery', value: average(entries, 'recovery') },
    { metric: 'Low stress', value: 100 - average(entries, 'stress') },
    { metric: 'Sleep', value: average(entries.map((entry) => ({ score: entry.checkin?.sleep ?? 60 })), 'score') }
  ]), [entries]);

  return (
    <section className="chart-card glass-panel" aria-labelledby="chart-title">
      <div className="chart-header advanced-chart-header">
        <div>
          <p className="eyebrow">Mood intelligence</p>
          <h2 id="chart-title">Score, recovery, signals, and distribution</h2>
        </div>
        <div className="segmented-control scroll-tabs" role="tablist" aria-label="Chart type">
          <button className={mode === 'score' ? 'active' : ''} onClick={() => setMode('score')} type="button"><LineChartIcon size={16} /> Score</button>
          <button className={mode === 'recovery' ? 'active' : ''} onClick={() => setMode('recovery')} type="button"><HeartPulse size={16} /> Recovery</button>
          <button className={mode === 'signals' ? 'active' : ''} onClick={() => setMode('signals')} type="button"><Activity size={16} /> Signals</button>
          <button className={mode === 'distribution' ? 'active' : ''} onClick={() => setMode('distribution')} type="button"><BarChart3 size={16} /> Mix</button>
          <button className={mode === 'compass' ? 'active' : ''} onClick={() => setMode('compass')} type="button"><RadarIcon size={16} /> Compass</button>
        </div>
      </div>

      <div className="chart-wrap advanced-chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'score' ? (
            <AreaChart data={data} margin={{ top: 12, right: 18, bottom: 6, left: -18 }}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="var(--brand)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="score" stroke="var(--brand)" strokeWidth={3} fill="url(#scoreGradient)" dot={{ r: 4 }} activeDot={{ r: 7 }} />
              <Line type="monotone" dataKey="movingAverage" stroke="var(--ink)" strokeDasharray="5 5" strokeWidth={2} dot={false} />
            </AreaChart>
          ) : mode === 'recovery' ? (
            <ComposedChart data={data} margin={{ top: 12, right: 18, bottom: 6, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="strain" radius={[10, 10, 4, 4]} fill="var(--rose)" opacity={0.42} />
              <Line type="monotone" dataKey="recovery" stroke="var(--green)" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="sleep" stroke="var(--violet)" strokeWidth={2} dot={false} />
            </ComposedChart>
          ) : mode === 'signals' ? (
            <ComposedChart data={data} margin={{ top: 12, right: 18, bottom: 6, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="stress" radius={[10, 10, 4, 4]} fill="var(--rose)" opacity={0.45} />
              <Line type="monotone" dataKey="energy" stroke="var(--green)" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="clarity" stroke="var(--violet)" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          ) : mode === 'distribution' ? (
            <BarChart data={distribution} margin={{ top: 12, right: 18, bottom: 6, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[12, 12, 4, 4]} fill="var(--brand)" />
            </BarChart>
          ) : (
            <RadarChart data={radar} outerRadius="75%">
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip content={<RadarTooltip />} />
              <Radar dataKey="value" stroke="var(--brand)" fill="var(--brand)" fillOpacity={0.24} strokeWidth={3} />
            </RadarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="chart-caption">
        <Compass size={15} />
        {mode === 'recovery'
          ? 'Recovery combines mood, energy, clarity, sleep, social, body, and stress into one local score.'
          : 'Use multiple views before drawing conclusions; patterns get stronger with consistent check-ins.'}
      </div>
    </section>
  );
}
