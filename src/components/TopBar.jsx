import { useState } from 'react';
import { Plus, PanelLeftClose, PanelLeftOpen, LogOut, User } from 'lucide-react';
import Mascot from './MascotArt';
import ThemePicker from './ThemePicker';

export default function TopBar({ title, theme, setTheme, g, profile, onProfile, onAdd, collapsed, onToggleSidebar, user, onSignOut }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  return (
    <header className="topbar">
      <button className="icon-btn tb-toggle" onClick={onToggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}>
        <Toggle size={20} strokeWidth={1.9} />
      </button>
      <h1>{title}</h1>
      <div className="pop-wrap">
        <button className="swatch-btn" aria-label="Customize theme" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <i style={{ background: 'var(--accent)' }} /><i style={{ background: 'var(--secondary)' }} />
        </button>
        {open && <><div className="pop-back" onClick={() => setOpen(false)} /><div className="popover"><ThemePicker theme={theme} setTheme={setTheme} /></div></>}
      </div>
      <span className="level-pill num" title={g.lvl.name}>Lv. {g.lvl.level} · {g.points.total} pts</span>
      <div className="pop-wrap">
        <button className="chip" onClick={() => setMenu((v) => !v)} aria-label="Account menu" aria-expanded={menu}>
          <Mascot kind={profile.avatar} mood="happy" size={30} />
          <span className="chip-name">{profile.username}</span><i className="status-dot" />
        </button>
        {menu && (
          <>
            <div className="pop-back" onClick={() => setMenu(false)} />
            <div className="popover acct-menu">
              <p className="menu-email">{user?.email}</p>
              <button className="menu-item" onClick={() => { setMenu(false); onProfile(); }}><User size={16} /> Profile & Badges</button>
              <button className="menu-item" onClick={() => { setMenu(false); onSignOut(); }}><LogOut size={16} /> Log out</button>
            </div>
          </>
        )}
      </div>
      <button className="add-btn top" onClick={onAdd}><Plus size={18} strokeWidth={2.5} /><span>Add a Cup</span></button>
    </header>
  );
}