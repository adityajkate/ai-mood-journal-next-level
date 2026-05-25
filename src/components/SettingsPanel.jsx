import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, KeyRound, Moon, Palette, ServerCog, Shield, SlidersHorizontal, Target } from 'lucide-react';

const modelPresets = [
  'meta/llama-3.3-70b-instruct',
  'meta/llama-3.1-70b-instruct',
  'mistralai/mixtral-8x22b-instruct-v0.1',
  'nvidia/llama-3.1-nemotron-70b-instruct'
];

export function SettingsPanel({ settings, onChange }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => setLocalSettings(settings), [settings]);

  const updateField = (field, value, autosave = false) => {
    setSaved(false);
    const next = { ...localSettings, [field]: value };
    setLocalSettings(next);
    if (autosave) onChange(next);
  };

  const save = (event) => {
    event.preventDefault();
    onChange({ ...localSettings, weeklyGoal: Number(localSettings.weeklyGoal) || 5 });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section className="settings-card glass-panel" aria-labelledby="settings-title">
      <div className="section-heading compact">
        <span className="icon-chip"><ServerCog size={18} /></span>
        <div>
          <p className="eyebrow">Control center</p>
          <h2 id="settings-title">Model, privacy, and feel</h2>
        </div>
      </div>
      <p className="settings-copy">Use local fallback by default, or connect NVIDIA NIM for richer structured mood analysis.</p>

      <form className="settings-form" onSubmit={save}>
        <label>
          <span><KeyRound size={15} /> API key</span>
          <div className="key-field">
            <input type={showKey ? 'text' : 'password'} value={localSettings.apiKey} onChange={(event) => updateField('apiKey', event.target.value)} placeholder="nvapi-..." autoComplete="off" />
            <button type="button" onClick={() => setShowKey((value) => !value)} aria-label={showKey ? 'Hide key' : 'Show key'}>{showKey ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </label>

        <label>
          <span>Model</span>
          <input list="model-presets" value={localSettings.model} onChange={(event) => updateField('model', event.target.value)} placeholder="meta/llama-3.3-70b-instruct" />
          <datalist id="model-presets">{modelPresets.map((model) => <option key={model} value={model} />)}</datalist>
        </label>

        <label>
          <span>Endpoint</span>
          <input value={localSettings.baseUrl} onChange={(event) => updateField('baseUrl', event.target.value)} placeholder="https://integrate.api.nvidia.com/v1/chat/completions" />
        </label>

        <div className="settings-row">
          <label>
            <span><Moon size={15} /> Theme</span>
            <select value={localSettings.theme} onChange={(event) => updateField('theme', event.target.value, true)}>
              <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
            </select>
          </label>
          <label>
            <span><SlidersHorizontal size={15} /> Density</span>
            <select value={localSettings.density} onChange={(event) => updateField('density', event.target.value, true)}>
              <option value="comfortable">Comfortable</option><option value="compact">Compact</option>
            </select>
          </label>
        </div>

        <div className="settings-row">
          <label>
            <span><Palette size={15} /> Accent</span>
            <select value={localSettings.accent} onChange={(event) => updateField('accent', event.target.value, true)}>
              <option value="ember">Ember</option><option value="sage">Sage</option><option value="violet">Violet</option><option value="rose">Rose</option>
            </select>
          </label>
          <label>
            <span><Target size={15} /> Weekly goal</span>
            <input type="number" min="1" max="7" value={localSettings.weeklyGoal} onChange={(event) => updateField('weeklyGoal', event.target.value)} />
          </label>
        </div>

        <label>
          <span>Coaching mode</span>
          <select value={localSettings.coachMode} onChange={(event) => updateField('coachMode', event.target.value, true)}>
            <option value="balanced">Balanced</option>
            <option value="gentle">Gentle</option>
            <option value="direct">Direct</option>
            <option value="reflective">Reflective</option>
          </select>
        </label>

        <label className="toggle-line">
          <input type="checkbox" checked={Boolean(localSettings.privacyMode)} onChange={(event) => updateField('privacyMode', event.target.checked, true)} />
          <span><Shield size={15} /> Hide journal text in cards</span>
        </label>

        <button className="secondary-button full-width" type="submit">{saved ? <Check size={17} /> : null}{saved ? 'Saved locally' : 'Save connection'}</button>
      </form>
      <p className="privacy-note">For a real public launch, proxy API calls through a server so your API key is not exposed in browser code.</p>
    </section>
  );
}
