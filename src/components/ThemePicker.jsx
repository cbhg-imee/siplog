import { BASES, ACCENTS } from '../data/themes';
export default function ThemePicker({ theme, setTheme, studio = false }) {
  return (
    <div className={`theme-picker ${studio ? 'studio' : ''}`}>
      <p className="tp-label">Base</p>
      <div className="tp-row">
        {BASES.map((b) => (
          <button key={b.id} className={`tp-card ${theme.base === b.id ? 'on' : ''}`} onClick={() => setTheme({ ...theme, base: b.id })} aria-pressed={theme.base === b.id}>
            <span className="tp-dots">{b.colors.map((c) => <i key={c} style={{ background: c }} />)}</span><span>{b.name}</span>
          </button>
        ))}
      </div>
      <p className="tp-label">Accent</p>
      <div className="tp-row">
        {ACCENTS.map((a) => (
          <button key={a.id} className={`tp-card ${theme.accent === a.id ? 'on' : ''}`} onClick={() => setTheme({ ...theme, accent: a.id })} aria-pressed={theme.accent === a.id}>
            <span className="tp-dots">{a.colors.map((c) => <i key={c} style={{ background: c }} />)}</span><span>{a.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
