import { useRef, useState } from 'react';
import { Download, Upload, Sparkles, Trash2, LogOut } from 'lucide-react';
import ThemePicker from './ThemePicker';
import { validTheme } from '../data/themes';
import { DEFAULT_PROFILE, DEFAULT_THEME, exportJSON, exportCSV, importJSON } from '../utils/storage';

const CURRENCIES = ['₱', '$', '¥', '€', '£', '₩'];
export default function SettingsView({ settings, setSettings, entries, setEntries, loadSample, theme, setTheme, profile, setProfile, user, onSignOut }) {
  const file = useRef(null);
  const [msg, setMsg] = useState('');
  const upd = (p) => setSettings({ ...settings, ...p });
  const onImport = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const d = await importJSON(f);
      setEntries(d.entries);
      if (d.settings) setSettings({ ...settings, ...d.settings });
      if (d.profile) setProfile({ ...DEFAULT_PROFILE, ...d.profile });
      if (validTheme(d.themeConfig)) setTheme(d.themeConfig);
      setMsg('Backup imported.');
    } catch (err) { setMsg(`Import failed: ${err.message}`); }
  };
  return (
    <div className="view">
      <h1 className="page-title">Settings</h1>
      <section className="card stack">
        <div className="card-head"><h2 className="h2">Account</h2><span className="badge-pill">Signed in</span></div>
        <div className="row between">
          <div><strong>{profile.username}</strong><p className="hint">{user?.email}</p></div>
          <button className="ghost-btn" style={{ width: 'auto', padding: '11px 18px' }} onClick={onSignOut}><LogOut size={16} /> Log out</button>
        </div>
      </section>
      <section className="card stack">
        <label className="field"><span>Daily caffeine limit (mg)</span>
          <input className="num" type="number" min="50" step="25" value={settings.limit} onChange={(e) => upd({ limit: Math.max(1, Number(e.target.value) || 400) })} /></label>
        <div className="field"><span>Currency</span>
          <div className="seg-control">{CURRENCIES.map((c) => <button key={c} className={settings.currency === c ? 'on' : ''} onClick={() => upd({ currency: c })}>{c}</button>)}</div></div>
        <div className="field"><span>Default drink category</span>
          <div className="seg-control">{['coffee', 'matcha'].map((c) => <button key={c} className={settings.defaultCategory === c ? 'on' : ''} onClick={() => upd({ defaultCategory: c })}>{c[0].toUpperCase() + c.slice(1)}</button>)}</div></div>
      </section>
      <section className="card stack">
        <div className="card-head"><h2 className="h2">Theme Studio</h2><button className="link-btn" onClick={() => setTheme(DEFAULT_THEME)}>Reset to Classic Default</button></div>
        <ThemePicker theme={theme} setTheme={setTheme} studio />
        <div className="preview">
          <div className="row between"><strong>Preview</strong><span className="badge-pill num">Lv. 2 · 140 pts</span></div>
          <div className="bar"><span className="seg coffee" style={{ width: '45%' }} /><span className="seg matcha" style={{ width: '25%' }} /></div>
          <div className="row"><button className="add-btn small" type="button">Add a Cup</button><span className="tag matcha">Matcha</span><span className="tag coffee">Coffee</span></div>
        </div>
      </section>
      <section className="card stack">
        <h2 className="h2">Your data</h2>
        <div className="two">
          <button className="ghost-btn" onClick={() => exportJSON(entries, settings, { profile, themeConfig: theme })}><Download size={16} /> Export JSON</button>
          <button className="ghost-btn" onClick={() => exportCSV(entries)}><Download size={16} /> Export CSV</button>
        </div>
        <button className="ghost-btn" onClick={() => file.current.click()}><Upload size={16} /> Import JSON backup</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={onImport} />
        <button className="ghost-btn matcha" onClick={() => { if (!Object.keys(entries).length || window.confirm('Replace your current entries with sample data?')) { loadSample(); setMsg('Sample data loaded.'); } }}><Sparkles size={16} /> Load sample data</button>
        <button className="ghost-btn danger" onClick={() => { if (window.confirm('Delete every logged drink from your account? This cannot be undone.')) { setEntries({}); setMsg('All data cleared.'); } }}><Trash2 size={16} /> Clear all data</button>
        {msg && <p className="hint" role="status">{msg}</p>}
      </section>
    </div>
  );
}