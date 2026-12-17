import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Pencil, Trash2, Coffee } from 'lucide-react';
import DrinkIcon, { TempBadge } from './DrinkIcon';
import Mascot from './MascotArt';
import { MONTHS, WEEKDAYS, monthGrid, prettyDate, shiftMonth, getTodayISO } from '../utils/calendar';

export default function CalendarView({ entries, settings, selected, setSelected, onEdit, onDelete, avatar }) {
  const [view, setView] = useState(() => ({ year: Number(selected.slice(0, 4)), month: Number(selected.slice(5, 7)) - 1 }));
  const [dir, setDir] = useState('next');
  const [picker, setPicker] = useState(false);
  const [pickYear, setPickYear] = useState(view.year);
  const today = getTodayISO();
  const grid = useMemo(() => monthGrid(view.year, view.month), [view]);

  const goTo = (year, month) => {
    setDir(year * 12 + month >= view.year * 12 + view.month ? 'next' : 'prev');
    setView({ year, month });
  };
  const step = (delta) => { const n = shiftMonth(view.year, view.month, delta); goTo(n.year, n.month); };
  const jumpToday = () => { goTo(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1); setSelected(today); };
  const atToday = selected === today && view.year === Number(today.slice(0, 4)) && view.month === Number(today.slice(5, 7)) - 1;

  const list = entries[selected] || [];
  const sum = (k, f = () => true) => list.filter(f).reduce((s, e) => s + (Number(e[k]) || 0), 0);
  const coffeeMg = sum('caffeineMg', (e) => e.category === 'coffee'), matchaMg = sum('caffeineMg', (e) => e.category === 'matcha');
  const total = coffeeMg + matchaMg, limit = settings.limit || 400, over = total > limit;
  const cPct = Math.min(100, (coffeeMg / limit) * 100), mPct = Math.min(100 - cPct, (matchaMg / limit) * 100);

  return (
    <div className="cal-layout">
      <section className="card cal-card">
        <header className="month-head">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous month"><ChevronLeft size={20} /></button>
          <div className="month-center">
            <div className="pop-wrap">
              <h2 className="month-title">
                <button className="month-title-btn" onClick={() => { setPickYear(view.year); setPicker((o) => !o); }} aria-expanded={picker} aria-label="Pick month and year">
                  {MONTHS[view.month]} <span className="num">{view.year}</span> <ChevronDown size={16} />
                </button>
              </h2>
              {picker && (
                <>
                  <div className="pop-back" onClick={() => setPicker(false)} />
                  <div className="popover month-pop">
                    <div className="row between">
                      <button className="icon-btn sm" onClick={() => setPickYear((y) => y - 1)} aria-label="Previous year"><ChevronLeft size={18} /></button>
                      <strong className="num">{pickYear}</strong>
                      <button className="icon-btn sm" onClick={() => setPickYear((y) => y + 1)} aria-label="Next year"><ChevronRight size={18} /></button>
                    </div>
                    <div className="month-grid">
                      {MONTHS.map((n, i) => (
                        <button key={n} className={`mp ${pickYear === view.year && i === view.month ? 'on' : ''}`} onClick={() => { goTo(pickYear, i); setPicker(false); }}>{n.slice(0, 3)}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            <button className="today-btn" onClick={jumpToday} disabled={atToday}>Today</button>
          </div>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next month"><ChevronRight size={20} /></button>
        </header>
        <div className="weekdays">{WEEKDAYS.map((d, i) => <span key={i}>{d}</span>)}</div>
        <div className="slide-clip">
          <div key={`${view.year}-${view.month}`} className={`grid slide-${dir}`}>
            {grid.map((c, i) => {
              if (!c) return <span key={`e${i}`} />;
              const l = entries[c.iso] || [], last = l[l.length - 1];
              return (
                <button key={c.iso} className={`day ${l.length ? 'has' : ''} ${selected === c.iso ? 'sel' : ''} ${c.iso === today ? 'today' : ''}`} onClick={() => setSelected(c.iso)} aria-label={`${prettyDate(c.iso)}, ${l.length} drinks${c.iso === today ? ', today' : ''}`}>
                  {last ? <DrinkIcon drinkType={last.drinkType} temperature={last.temperature} category={last.category} size={36} /> : <span className="num">{c.day}</span>}
                  {l.length > 1 && <span className="count-badge num">{l.length}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="day-panel">
        <section className="card">
          <div className="card-head"><h2 className="h2"><Coffee size={18} /> {prettyDate(selected)}</h2><span className={`badge-pill num ${over ? 'over' : ''}`}>{total} / {limit} mg</span></div>
          <div className="bar" role="progressbar" aria-valuenow={total} aria-valuemax={limit}>
            <span className="seg coffee" style={{ width: `${cPct}%` }} /><span className="seg matcha" style={{ width: `${mPct}%` }} />
          </div>
          {over && <p className="hint warn">Over your daily limit by {total - limit} mg.</p>}
          <div className="quick">
            <div><strong className="num">{list.length}</strong><span>Cups</span></div>
            <div><strong className="num">{sum('sugarG')} g</strong><span>Sugar</span></div>
            <div><strong className="num">{settings.currency}{sum('price').toLocaleString()}</strong><span>Spend</span></div>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><h2 className="h2">Drink log</h2></div>
          <ul className="log">
            {list.map((e) => (
              <li key={e.id} className="log-item">
                <div className={`thumb ${e.category}`}><DrinkIcon drinkType={e.drinkType} temperature={e.temperature} category={e.category} size={34} /></div>
                <div className="log-main"><strong>{e.drinkType}</strong>
                  <div className="meta"><TempBadge temperature={e.temperature} /><span className="cap">{e.size}</span><span className="num">{e.time}</span></div>
                  {e.notes && <div className="meta note">{e.notes}</div>}</div>
                <div className="log-side"><span className="num mg">{e.caffeineMg} mg</span>
                  <div className="actions">
                    <button className="icon-btn sm" onClick={() => onEdit(e)} aria-label="Edit"><Pencil size={15} /></button>
                    <button className="icon-btn sm" onClick={() => onDelete(e)} aria-label="Delete"><Trash2 size={15} /></button></div></div>
              </li>
            ))}
          </ul>
          {!list.length && <div className="empty-art"><Mascot kind={avatar} mood="sleepy" size={84} bob /><p>A quiet day. Tap “Add a Cup” to log a sip.</p></div>}
        </section>
      </div>
    </div>
  );
}