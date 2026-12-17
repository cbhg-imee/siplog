import { CupSoda, BarChart3, Settings, Award } from 'lucide-react';
export const NAV_ITEMS = [
  { id: 'calendar', label: 'Calendar', Icon: CupSoda },
  { id: 'stats', label: 'Statistics', Icon: BarChart3 },
  { id: 'profile', label: 'Profile & Badges', Icon: Award },
  { id: 'settings', label: 'Settings', Icon: Settings },
];
// Compact bar shown only on mobile (CSS); the sidebar handles desktop.
export default function BottomNav({ tab, onChange }) {
  return (
    <nav className="nav-wrap" aria-label="Main">
      <div className="nav-pill">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button key={id} className={`nav-btn ${tab === id ? 'active' : ''}`} onClick={() => onChange(id)} aria-label={label} aria-current={tab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={1.9} />
          </button>
        ))}
      </div>
    </nav>
  );
}
