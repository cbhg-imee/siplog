import { useId } from 'react';
import { Snowflake, Flame } from 'lucide-react';
import { presetByName } from '../data/drinks';

const LINE = '#d6cdc1';
export default function DrinkIcon({ drinkType, temperature = 'iced', category = 'coffee', size = 44 }) {
  const uid = useId().replace(/:/g, '');
  const p = presetByName(drinkType);
  const [a, b] = p ? p.colors : category === 'matcha' ? ['#8fb36f', '#f4efe6'] : ['#8a5a3b', '#d9bfa0'];
  const cup = 'M10 17 H38 L35 52 Q34.7 54 33 54 H15 Q13.3 54 13 52 Z';
  let body;
  if (temperature === 'hot' && p?.mug) {
    body = (<>
      <ellipse cx="22" cy="51" rx="17" ry="3" fill="#ebe4da" />
      <path d="M36 27 H40 Q46 27 46 33 Q46 40 38 40" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      <path d="M7 22 H37 V38 Q37 49 22 49 Q7 49 7 38 Z" fill="#fffdf9" stroke={LINE} />
      <ellipse cx="22" cy="22" rx="15" ry="4.2" fill={b} stroke={LINE} />
      <ellipse cx="22" cy="22" rx="11.5" ry="2.9" fill={a} />
      <path d="M22 24 l-3.4-2.4 a1.9 1.9 0 0 1 3.4-1.4 a1.9 1.9 0 0 1 3.4 1.4z" fill={b} opacity=".9" />
      <path d="M17 14 q-2-3 0-6 M23 14 q-2-3 0-6 M29 14 q-2-3 0-6" fill="none" stroke="#e3dbd0" strokeWidth="1.6" strokeLinecap="round" />
    </>);
  } else if (temperature === 'hot') {
    body = (<>
      <rect x="12" y="3" width="24" height="5" rx="2.2" fill="#6d5a4b" />
      <rect x="9" y="8" width="30" height="5" rx="2" fill="#57463a" />
      <path d="M10 13 H38 L35 52 Q34.7 54 33 54 H15 Q13.3 54 13 52 Z" fill="#fffdf9" stroke={LINE} />
      <path d="M11.3 24 H36.7 L35.7 40 H12.3 Z" fill={a} />
      <rect x="11.8" y="31" width="24.4" height="2.4" fill={b} opacity=".75" />
    </>);
  } else {
    body = (<>
      <rect x="29" y="1" width="3.2" height="17" rx="1.6" fill="#e58a8a" transform="rotate(10 30 10)" />
      <path d="M9 16 Q24 4 39 16 Z" fill="#fff" fillOpacity=".8" stroke={LINE} />
      <rect x="8" y="15" width="32" height="3.2" rx="1.6" fill="#e9e2d8" />
      <clipPath id={`c${uid}`}><path d={cup} transform="translate(0 1)" /></clipPath>
      <path d={cup} transform="translate(0 1)" fill="#fff" fillOpacity=".55" />
      <g clipPath={`url(#c${uid})`}>
        <rect x="8" y="20" width="32" height="36" fill={b} />
        <rect x="8" y="20" width="32" height="14" fill={a} />
        <rect x="8" y="32" width="32" height="4" fill={a} opacity=".45" />
        <g fill="#fff" fillOpacity=".6" stroke="#fff" strokeOpacity=".8">
          <rect x="16" y="24" width="8" height="8" rx="2" transform="rotate(-12 20 28)" />
          <rect x="25" y="29" width="8" height="8" rx="2" transform="rotate(14 29 33)" />
          <rect x="18" y="38" width="7" height="7" rx="2" transform="rotate(8 21 41)" />
        </g>
      </g>
      <path d={cup} transform="translate(0 1)" fill="none" stroke={LINE} />
    </>);
  }
  return <svg width={size} height={size * (56 / 48)} viewBox="0 0 48 56" aria-hidden="true">{body}</svg>;
}

export function TempBadge({ temperature }) {
  const iced = temperature === 'iced';
  return (
    <span className={`temp-badge ${iced ? 'iced' : 'hot'}`}>
      {iced ? <Snowflake size={11} strokeWidth={2.4} /> : <Flame size={11} strokeWidth={2.4} />}
      {iced ? 'Iced' : 'Hot'}
    </span>
  );
}
