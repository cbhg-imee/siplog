import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Mascot from './MascotArt';
import CupPhysicsPile from './CupPhysicsPile';
import { getTodayISO, rangeFor, rangeLabel, stepAnchor, daysBetween, flatten } from '../utils/calendar';

const fmt = (n, d = 0) => Number(n).toLocaleString('en', { maximumFractionDigits: d, minimumFractionDigits: d });

export default function StatisticsView({ entries, settings, avatar }) {
  const [tf, setTf] = useState('month');
  const [anchor, setAnchor] = useState(getTodayISO);
  const [filter, setFilter] = useState('all');
  const step = (d) => setAnchor((a) => stepAnchor(tf, a, d));

  const s = useMemo(() => {
    const [a, b] = rangeFor(tf, anchor); // ISO strings, so weeks spanning two years aggregate correctly
    const inRange = flatten(entries).filter((e) => e.date >= a && e.date <= b)
      .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
    const list = filter === 'all' ? inRange : inRange.filter((e) => e.category === filter);
    const sum = (k) => list.reduce((t, e) => t + (Number(e[k]) || 0), 0);
    const div = tf === 'year' ? 12 : daysBetween(a, b);
    const counts = {};
    list.forEach((e) => (counts[e.drinkType] = (counts[e.drinkType] || 0) + 1));
    return {
      list, cups: list.length, spend: sum('price'), caffeine: sum('caffeineMg'), sugar: sum('sugarG'), div,
      coffee: list.filter((e) => e.category === 'coffee').length, matcha: list.filter((e) => e.category === 'matcha').length,
      ratioCoffee: inRange.filter((e) => e.category === 'coffee').length, ratioMatcha: inRange.filter((e) => e.category === 'matcha').length,
      ranked: Object.entries(counts).sort((x, y) => y[1] - x[1]),
    };
  }, [entries, tf, anchor, filter]);

  const avgLabel = tf === 'year' ? 'Monthly avg' : 'Daily avg';
  const rt = s.ratioCoffee + s.ratioMatcha;
  const cp = rt ? (s.ratioCoffee / rt) * 100 : 50;

  return (
    <div className="view">
      <div className="stats-controls">
        <div className="seg-control wide">
          {['week', 'month', 'year'].map((t) => <button key={t} className={tf === t ? 'on' : ''} onClick={() => setTf(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
        </div>
        <div className="stepper">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={20} /></button>
          <strong className="num">{rangeLabel(tf, anchor)}</strong>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="stats-grid">
        <CupPhysicsPile drinks={s.list} filter={filter} setFilter={setFilter} />
        <div className="kpis">
          <div className="card kpi"><span className="kpi-label">Total cups</span><strong className="kpi-big num">{s.cups}</strong>
            <span className="kpi-sub num">{settings.currency}{fmt(s.spend)} spent</span>
            <span className="kpi-sub num"><i className="dot coffee" />{s.coffee} coffee · <i className="dot matcha" />{s.matcha} matcha</span></div>
          <div className="card kpi"><span className="kpi-label">Caffeine</span><strong className="kpi-big num">{fmt(s.caffeine)}<small> mg</small></strong>
            <span className="kpi-sub num">{avgLabel} {fmt(s.caffeine / s.div)} mg</span></div>
          <div className="card kpi"><span className="kpi-label">Sugar</span><strong className="kpi-big num">{fmt(s.sugar)}<small> g</small></strong>
            <span className="kpi-sub num">{avgLabel} {fmt(s.sugar / s.div, 1)} g</span></div>
        </div>
      </div>

      <section className="card">
        <div className="card-head"><h2 className="h2">Drink breakdown</h2><span className="badge-pill num">{s.cups} cups</span></div>
        <div className="break-grid">
          <div>
            <div className="ratio" aria-label={`${Math.round(cp)}% coffee, ${Math.round(100 - cp)}% matcha`}>
              <span style={{ width: `${cp}%` }} className="coffee" /><span style={{ width: `${100 - cp}%` }} className="matcha" />
            </div>
            <div className="row between hint num"><span>Coffee {s.ratioCoffee}</span><span>Matcha {s.ratioMatcha}</span></div>
          </div>
          <div>
            <ol className="ranked">
              {s.ranked.map(([name, c]) => <li key={name}><span>{name}</span><strong className="num">{c} {c === 1 ? 'Cup' : 'Cups'}</strong></li>)}
            </ol>
            {!s.ranked.length && <div className="empty-art"><Mascot kind={avatar} mood="sleepy" size={84} bob /><p>No drinks in this period yet.</p></div>}
          </div>
        </div>
      </section>
    </div>
  );
}