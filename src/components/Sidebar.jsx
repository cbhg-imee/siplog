import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Mascot from './MascotArt';
import { NAV_ITEMS } from './BottomNav';

const LINES = {
  sleepy: () => 'Ready for your first sip!',
  happy: (c, w) => `Nice sip! ${c.cups} ${c.cups === 1 ? 'cup' : 'cups'} ${w}.`,
  energized: (c) => `Energized! ${c.cups} cups · ${c.streak}-day streak.`,
  mindful: () => 'Staying mindful today',
};

export default function Sidebar({ tab, onChange, avatar, companion, when, collapsed, onToggle }) {
  const line = LINES[companion.mood](companion, when);
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  return (
    <aside className="sidebar">
      <div className="side-head">
        <div className="brand">
          <Mascot kind="cuppy" mood="happy" size={44} />
          <span className="brand-name">SipLog</span>
          <span className="pill-2027 num">{new Date().getFullYear()}</span>
        </div>
        <button className="icon-btn side-toggle" onClick={onToggle} aria-label={toggleLabel} aria-expanded={!collapsed} data-tip={toggleLabel}>
          <Toggle size={20} strokeWidth={1.9} />
        </button>
      </div>
      <nav className="side-nav" aria-label="Main">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button key={id} className={`side-link ${tab === id ? 'active' : ''}`} onClick={() => onChange(id)} aria-current={tab === id ? 'page' : undefined} aria-label={label} data-tip={label}>
            <Icon size={20} strokeWidth={1.9} />
            <span className="side-label">{label}</span>
          </button>
        ))}
      </nav>
      <div className={`companion ${companion.mood}`} data-tip={line} tabIndex={collapsed ? 0 : -1}>
        <Mascot kind={avatar} mood={companion.mood} size={96} bob />
        <p className="comp-text" aria-live="polite">{line}</p>
      </div>
    </aside>
  );
}