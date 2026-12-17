const INK = '#3b2a22';
const o = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };
const tone = (v, p) => `color-mix(in srgb, var(${v}) ${p}%, #fff)`;
export const AVATARS = [
  { id: 'bean', name: 'Bean' }, { id: 'drop', name: 'Matcha Drop' }, { id: 'foam', name: 'Foam Puff' },
  { id: 'kori', name: 'Kori' }, { id: 'cuppy', name: 'Cuppy' }, { id: 'frog', name: 'Matcha Frog' },
];
const spark = (x, y, s, fill = '#ffd45e') => <path key={`${x}${y}`} d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill={fill} />;

function Face({ cx = 50, ey, my, s = 13, mood }) {
  const L = cx - s, R = cx + s, glint = mood === 'happy' || mood === 'energized';
  return (
    <g>
      {mood === 'sleepy' ? <>
        <path d={`M${L - 4} ${ey}q4 4 8 0`} fill="none" {...o} strokeWidth="2.2" /><path d={`M${R - 4} ${ey}q4 4 8 0`} fill="none" {...o} strokeWidth="2.2" />
      </> : [L, R].map((x) => <g key={x}><circle cx={x} cy={ey} r="3.4" fill={INK} />{glint && <circle cx={x + 1.2} cy={ey - 1.3} r="1.2" fill="#fff" />}</g>)}
      <ellipse cx={L - 7} cy={my - 3} rx="4.6" ry="3" fill="#f4a0a0" opacity=".55" /><ellipse cx={R + 7} cy={my - 3} rx="4.6" ry="3" fill="#f4a0a0" opacity=".55" />
      {mood === 'sleepy' ? <ellipse cx={cx} cy={my} rx="2" ry="1.7" fill={INK} opacity=".8" />
        : mood === 'energized' ? <path d={`M${cx - 5} ${my - 1}q5 10 10 0z`} fill={INK} {...o} strokeWidth="1.4" />
        : <path d={`M${cx - 5} ${my - 1}q5 6 10 0`} fill="none" {...o} strokeWidth="2" />}
    </g>
  );
}

const ART = {
  bean: { ey: 54, my: 66, body: <>
    <path d="M50 12C76 14 88 44 76 70C66 92 38 94 26 74C14 54 24 14 50 12Z" fill={tone('--accent', 45)} {...o} />
    <path d="M50 15C44 24 56 32 50 40" fill="none" stroke={tone('--accent', 85)} strokeWidth="4" strokeLinecap="round" /></> },
  drop: { ey: 62, my: 72, s: 12, body: <>
    <path d="M50 14C46 4 36 4 32 8C38 14 44 14 50 14ZM50 14C54 2 64 2 68 6C62 14 56 14 50 14Z" fill={tone('--secondary', 85)} {...o} />
    <path d="M50 12C50 12 18 46 18 66a32 30 0 0 0 64 0C82 46 50 12 50 12Z" fill={tone('--secondary', 50)} {...o} /></> },
  foam: { ey: 56, my: 67, s: 12, body: <>
    <path d="M84 56L90 86" stroke={INK} strokeWidth="3" strokeLinecap="round" /><ellipse cx="83" cy="50" rx="5.5" ry="7.5" fill="#e6e0d8" {...o} />
    <g fill={INK} stroke={INK} strokeWidth="5"><circle cx="30" cy="60" r="18" /><circle cx="50" cy="46" r="22" /><circle cx="70" cy="60" r="18" /><rect x="30" y="58" width="40" height="26" rx="13" /></g>
    <g fill="#fffdf9"><circle cx="30" cy="60" r="18" /><circle cx="50" cy="46" r="22" /><circle cx="70" cy="60" r="18" /><rect x="30" y="58" width="40" height="26" rx="13" /></g></> },
  kori: { ey: 54, my: 66, body: <>
    <path d="M64 30L70 8H86" fill="none" stroke={INK} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M64 30L70 8H86" fill="none" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="18" y="26" width="64" height="62" rx="22" fill="#cfe9f7" {...o} /><path d="M28 42q0-8 8-8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></> },
  cuppy: { ey: 60, my: 72, body: <>
    <path d="M38 22c-6-6 6-8 0-14M52 22c-6-6 6-8 0-14M66 22c-6-6 6-8 0-14" fill="none" stroke={tone('--accent', 50)} strokeWidth="3" strokeLinecap="round" />
    <path d="M78 48h6a10 10 0 0 1 0 22h-8" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M78 48h6a10 10 0 0 1 0 22h-8" fill="none" stroke={tone('--accent', 55)} strokeWidth="4.4" strokeLinecap="round" />
    <path d="M18 36H80V62C80 82 66 90 49 90C32 90 18 82 18 62Z" fill="#fffdf9" {...o} /><path d="M19 38H79V44H19Z" fill={tone('--accent', 55)} /></> },
  frog: { ey: 34, my: 56, s: 16, body: <>
    <g fill={INK} stroke={INK} strokeWidth="5"><circle cx="34" cy="34" r="13" /><circle cx="66" cy="34" r="13" /><ellipse cx="50" cy="62" rx="34" ry="28" /></g>
    <g fill={tone('--secondary', 50)}><circle cx="34" cy="34" r="13" /><circle cx="66" cy="34" r="13" /><ellipse cx="50" cy="62" rx="34" ry="28" /></g>
    <circle cx="34" cy="34" r="8.5" fill="#fff" /><circle cx="66" cy="34" r="8.5" fill="#fff" />
    <path d="M40 72L43 92H57L60 72Z" fill="#e8f6ff" {...o} /><path d="M50 72V62" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="33" cy="80" rx="8" ry="6" fill={tone('--secondary', 50)} {...o} /><ellipse cx="67" cy="80" rx="8" ry="6" fill={tone('--secondary', 50)} {...o} /></> },
};

export default function Mascot({ kind = 'cuppy', mood = 'happy', size = 64, bob = false, className = '' }) {
  const a = ART[kind] || ART.cuppy;
  return (
    <svg className={`mascot ${bob ? 'bob' : ''} ${className}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${kind} mascot, ${mood}`}>
      <ellipse cx="50" cy="95" rx="26" ry="3.2" fill="#000" opacity=".07" />
      {a.body}
      <Face ey={a.ey} my={a.my} s={a.s} mood={mood} />
      {mood === 'sleepy' && <g fill={INK} opacity=".5" fontWeight="700" fontFamily="sans-serif"><text x="76" y="22" fontSize="14">z</text><text x="85" y="11" fontSize="9">z</text></g>}
      {mood === 'energized' && <>{spark(13, 24, 7)}{spark(89, 30, 6)}{spark(80, 9, 4)}</>}
      {mood === 'happy' && spark(86, 18, 5, 'var(--secondary)')}
      {mood === 'mindful' && <g><path d="M82 62q-8 10-8 16a8 8 0 0 0 16 0q0-6-8-16z" fill="#8ec9ee" {...o} strokeWidth="2" /><circle cx="79.5" cy="78" r="1.8" fill="#fff" /></g>}
    </svg>
  );
}
