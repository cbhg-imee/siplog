import { Coffee, Flame, CalendarCheck, Medal, Leaf, Bean, Layers, Compass, Droplet, Sunrise, Sun, NotebookPen, Award } from 'lucide-react';
import Mascot, { AVATARS } from './MascotArt';
import { PRESETS } from '../data/drinks';
import { LEVELS } from '../utils/gamification';

const ICONS = { 'first-pour': Coffee, 'three-day': Flame, steady: CalendarCheck, 'month-mugs': Medal, 'matcha-lover': Leaf, 'bean-fan': Bean, 'best-both': Layers, explorer: Compass, mindful: Droplet, 'early-bird': Sunrise, afternoon: Sun, journalist: NotebookPen, quarter: Award };
const MOODS = ['Iced matcha mode', 'Running on espresso', 'Low-caff day', 'Slow morning sip'];

export default function ProfileView({ profile, setProfile, g, email }) {
  const up = (p) => setProfile({ ...profile, ...p });
  const unlocked = g.achievements.filter((a) => a.unlocked).length;
  const rows = [['Logged cups', g.stats.cups, 10, g.points.cups], ['Entries with notes', g.stats.notes, 5, g.points.notes], ['Days within limit', g.stats.limitDays, 10, g.points.limit], ['Streak days beyond day 1', g.stats.streakDays, 15, g.points.streak]];
  return (
    <div className="profile-layout">
      <div className="col">
        <section className="card stack">
          <div className="card-head"><h2 className="h2">Your profile</h2><span className="badge-pill">{g.lvl.name}</span></div>
          <div className="profile-hero">
            <Mascot kind={profile.avatar} mood="happy" size={110} bob />
           <div><strong className="hero-name">{profile.username || 'Sipper'}</strong><p className="hint">{profile.status}</p>{email && <p className="hint">{email}</p>}</div>
          </div>
          <label className="field"><span>Username</span><input maxLength={20} value={profile.username} onChange={(e) => up({ username: e.target.value })} /></label>
          <label className="field"><span>Status / mood</span><input maxLength={40} value={profile.status} onChange={(e) => up({ status: e.target.value })} /></label>
          <div className="mood-chips">{MOODS.map((m) => <button key={m} className={`mood-chip ${profile.status === m ? 'on' : ''}`} onClick={() => up({ status: m })}>{m}</button>)}</div>
          <label className="field"><span>Favorite drink</span>
            <select value={profile.favorite} onChange={(e) => up({ favorite: e.target.value })}>{PRESETS.map((p) => <option key={p.name}>{p.name}</option>)}</select></label>
          <label className="field"><span>Bio / sip goal</span><textarea rows={3} maxLength={140} placeholder="e.g. Try every matcha on the menu" value={profile.bio} onChange={(e) => up({ bio: e.target.value })} /></label>
          <div className="field"><span>Choose your buddy</span>
            <div className="avatar-grid">{AVATARS.map((a) => (
              <button key={a.id} className={`avatar-opt ${profile.avatar === a.id ? 'on' : ''}`} onClick={() => up({ avatar: a.id })} aria-pressed={profile.avatar === a.id}>
                <Mascot kind={a.id} mood="happy" size={58} /><span>{a.name}</span></button>))}</div></div>
        </section>
      </div>
      <div className="col">
        <section className="card stack">
          <div className="card-head"><h2 className="h2">Level</h2><span className="badge-pill num">{g.points.total} pts</span></div>
          <div className="row"><span className="lvl-badge num">{g.lvl.level}</span>
            <div className="grow"><strong>{g.lvl.name}</strong><p className="hint num">{g.lvl.next ? `${g.lvl.toNext} pts to ${g.lvl.next}` : 'Top rank reached'}</p></div></div>
          <div className="bar"><span className="seg coffee" style={{ width: `${g.lvl.pct}%` }} /></div>
          <ol className="ladder">{LEVELS.map((l, i) => <li key={l.name} className={i + 1 <= g.lvl.level ? 'done' : ''}><span>Lv.{i + 1} {l.name}</span><span className="num">{l.min} pts</span></li>)}</ol>
        </section>
        <section className="card">
          <div className="card-head"><h2 className="h2">Points breakdown</h2></div>
          <ul className="points">{rows.map(([l, n, v, t]) => <li key={l}><span>{l} <small className="num">{n} × {v}</small></span><strong className="num">+{t}</strong></li>)}
            <li className="total"><span>Total</span><strong className="num">{g.points.total} pts</strong></li></ul>
        </section>
        <section className="card">
          <div className="card-head"><h2 className="h2">Loyalty stamps</h2><span className="badge-pill num">{unlocked} / {g.achievements.length}</span></div>
          <div className="stamp-grid">{g.achievements.map((a, i) => { const I = ICONS[a.id]; return (
            <div key={a.id} className={`stamp ${a.unlocked ? 'on' : ''}`} title={a.desc}>
              <span className="stamp-ring" style={{ '--tilt': `${(i % 3) * 4 - 4}deg` }}><I size={24} strokeWidth={1.8} /></span>
              <strong>{a.name}</strong><small>{a.desc}</small>
              {!a.unlocked && <><div className="mini-bar"><span style={{ width: `${(a.cur / a.target) * 100}%` }} /></div><small className="num">{a.cur} / {a.target}</small></>}
            </div>); })}</div>
        </section>
      </div>
    </div>
  );
}
