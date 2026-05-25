import { Download, FileJson, FileSpreadsheet, NotebookText, Plus, Trash2, Upload } from 'lucide-react';
import { exportCsv, exportEntries, exportWeeklyReview, importEntriesFromFile } from '../services/storage.js';

export function DataControls({ entries, onClear, onImport, onAddSamples }) {
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const imported = await importEntriesFromFile(file);
      onImport(imported);
    } catch (error) {
      window.alert(error.message || 'Could not import that file.');
    }
  };

  return (
    <section className="side-card glass-panel">
      <p className="eyebrow">Data vault</p>
      <h2>Portable by design</h2>
      <p>Your entries are stored in this browser. Export data, download a weekly review, seed sample data, or clear the local journal.</p>
      <div className="button-grid advanced-button-grid">
        <button className="secondary-button" onClick={() => exportEntries(entries)} disabled={!entries.length}><FileJson size={16} /> JSON</button>
        <button className="secondary-button" onClick={() => exportCsv(entries)} disabled={!entries.length}><FileSpreadsheet size={16} /> CSV</button>
        <button className="secondary-button" onClick={() => exportWeeklyReview(entries)} disabled={!entries.length}><NotebookText size={16} /> Review</button>
        <label className="secondary-button import-button"><Upload size={16} /> Import<input type="file" accept="application/json,.json" onChange={handleImport} /></label>
        <button className="secondary-button" onClick={onAddSamples}><Plus size={16} /> Samples</button>
      </div>
      <button className="ghost-button danger full-width" onClick={onClear} disabled={!entries.length}><Trash2 size={16} /> Clear local journal</button>
      <p className="privacy-note"><Download size={15} /> JSON preserves every field. CSV is best for spreadsheets. Review exports markdown.</p>
    </section>
  );
}
