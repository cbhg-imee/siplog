import { useState } from 'react';
import { X, Snowflake, Flame } from 'lucide-react';
import DrinkIcon from './DrinkIcon';
import { PRESETS, SIZES, presetByName, estimate, uid } from '../data/drinks';
import { prettyDate } from '../utils/calendar';

const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

export default function AddDrinkModal({ date, editing, settings, onSave, onClose }) {
  const first = PRESETS.find((p) => p.category === settings.defaultCategory) || PRESETS[0];
  const init = editing || { category: first.category, drinkType: first.name, temperature: first.temp, size: 'medium', time: nowTime(), ...estimate(first, 'medium'), notes: '' };
  const [f, setF] = useState(init);
  const set = (patch) => setF((s) => ({ ...s, ...patch }));
  const pick = (p) => set({ drinkType: p.name, category: p.category, temperature: p.temp, ...estimate(p, f.size) });
  const setCategory = (c) => c !== f.category && pick(PRESETS.find((p) => p.category === c));
  const setSize = (size) => { const p = presetByName(f.drinkType); set({ size, ...(p ? estimate(p, size) : {}) }); };
  const num = (k) => (e) => set({ [k]: e.target.value === '' ? '' : Number(e.target.value) });
  const submit = () => onSave({ ...f, id: editing?.id || uid(), caffeineMg: Number(f.caffeineMg) || 0, sugarG: Number(f.sugarG) || 0, price: Number(f.price) || 0 });
  const Seg = ({ value, options, onChange, render }) => (
    <div className="seg-control">{options.map((o) => <button key={o} type="button" className={value === o ? 'on' : ''} onClick={() => onChange(o)}>{render ? render(o) : o}</button>)}</div>
  );

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={editing ? 'Edit drink' : 'Add a drink'} onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <div><h2 className="h2">{editing ? 'Edit cup' : 'Add a cup'}</h2><p className="hint">{prettyDate(date)}</p></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <Seg value={f.category} options={['coffee', 'matcha']} onChange={setCategory} render={(o) => o[0].toUpperCase() + o.slice(1)} />
        <div className="presets">
          {PRESETS.filter((p) => p.category === f.category).map((p) => (
            <button key={p.name} type="button" className={`preset ${f.drinkType === p.name ? 'on' : ''} ${p.category}`} onClick={() => pick(p)}>
              <DrinkIcon drinkType={p.name} temperature={f.drinkType === p.name ? f.temperature : p.temp} category={p.category} size={40} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        <div className="two">
          <label className="field"><span>Temperature</span>
            <Seg value={f.temperature} options={['iced', 'hot']} onChange={(temperature) => set({ temperature })} render={(o) => <>{o === 'iced' ? <Snowflake size={14} /> : <Flame size={14} />} {o === 'iced' ? 'Iced' : 'Hot'}</>} />
          </label>
          <label className="field"><span>Size</span>
            <Seg value={f.size} options={SIZES} onChange={setSize} render={(o) => o[0].toUpperCase() + o.slice(1)} />
          </label>
        </div>
        <div className="three">
          <label className="field"><span>Caffeine (mg)</span><input className="num" type="number" min="0" inputMode="numeric" value={f.caffeineMg} onChange={num('caffeineMg')} /></label>
          <label className="field"><span>Sugar (g)</span><input className="num" type="number" min="0" inputMode="numeric" value={f.sugarG} onChange={num('sugarG')} /></label>
          <label className="field"><span>Spend ({settings.currency})</span><input className="num" type="number" min="0" inputMode="decimal" value={f.price} onChange={num('price')} /></label>
        </div>
        <div className="two">
          <label className="field"><span>Time</span><input className="num" type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} /></label>
          <label className="field"><span>Café or notes</span><input type="text" maxLength={60} placeholder="Optional" value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
        </div>
        <button className="add-btn" onClick={submit}>{editing ? 'Save changes' : 'Add to this day'}</button>
      </div>
    </div>
  );
}
