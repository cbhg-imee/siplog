// Pure helpers: everything is derived from the entries dictionary + daily limit.
export const LEVELS = [
  { name: 'Tiny Bean', min: 0 }, { name: 'First Sip', min: 100 }, { name: 'Daily Regular', min: 250 },
  { name: 'Pour Over Pal', min: 450 }, { name: 'Sip Curator', min: 750 }, { name: 'Master Brewer', min: 1200 },
];
const dayNum = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };

export function computeStats(entries, limit) {
  const dates = Object.keys(entries).filter((d) => entries[d]?.length).sort();
  const s = { cups: 0, coffee: 0, matcha: 0, notes: 0, early: 0, afternoon: 0, both: 0, limitDays: 0, streakDays: 0, longest: 0, types: 0 };
  const types = new Set();
  for (const d of dates) {
    const l = entries[d];
    s.cups += l.length;
    if (l.reduce((t, e) => t + (Number(e.caffeineMg) || 0), 0) <= limit) s.limitDays++;
    const cats = new Set(l.map((e) => e.category));
    if (cats.has('coffee') && cats.has('matcha')) s.both++;
    for (const e of l) {
      s[e.category === 'matcha' ? 'matcha' : 'coffee']++;
      types.add(e.drinkType);
      if ((e.notes || '').trim()) s.notes++;
      if (e.time && e.time < '09:00') s.early++;
      if (e.time && e.time >= '14:00' && e.time <= '17:00') s.afternoon++;
    }
  }
  s.types = types.size;
  let run = 0;
  dates.forEach((d, i) => {
    run = i > 0 && dayNum(d) - dayNum(dates[i - 1]) === 1 ? run + 1 : 1;
    if (run > 1) s.streakDays++;
    s.longest = Math.max(s.longest, run);
  });
  return s;
}
export const streakEndingOn = (entries, iso) => {
  let n = 0, t = dayNum(iso);
  const has = (t) => { const d = new Date(t * 864e5); const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; return entries[k]?.length; };
  while (has(t)) { n++; t--; }
  return n;
};
export const pointsBreakdown = (s) => {
  const p = { cups: s.cups * 10, notes: s.notes * 5, limit: s.limitDays * 10, streak: s.streakDays * 15 };
  return { ...p, total: p.cups + p.notes + p.limit + p.streak };
};
export function levelFor(pts) {
  let i = 0;
  LEVELS.forEach((l, k) => { if (pts >= l.min) i = k; });
  const cur = LEVELS[i], next = LEVELS[i + 1];
  return { level: i + 1, name: cur.name, next: next?.name, toNext: next ? next.min - pts : 0, pct: next ? ((pts - cur.min) / (next.min - cur.min)) * 100 : 100 };
}
export const ACHIEVEMENTS = [
  { id: 'first-pour', name: 'First Pour', desc: 'Log your first cup', target: 1, get: (s) => s.cups },
  { id: 'three-day', name: 'Three-Day Ritual', desc: '3-day streak', target: 3, get: (s) => s.longest },
  { id: 'steady', name: 'Steady Sipper', desc: '7-day streak', target: 7, get: (s) => s.longest },
  { id: 'month-mugs', name: 'Month of Mugs', desc: '30-day streak', target: 30, get: (s) => s.longest },
  { id: 'matcha-lover', name: 'Matcha Lover', desc: '5 matcha drinks', target: 5, get: (s) => s.matcha },
  { id: 'bean-fan', name: 'Bean Enthusiast', desc: '5 coffee drinks', target: 5, get: (s) => s.coffee },
  { id: 'best-both', name: 'Best of Both', desc: 'Coffee and matcha on one day', target: 1, get: (s) => s.both },
  { id: 'explorer', name: 'Menu Explorer', desc: 'Try 5 different drinks', target: 5, get: (s) => s.types },
  { id: 'mindful', name: 'Mindful Caffeine', desc: '5 days within your limit', target: 5, get: (s) => s.limitDays },
  { id: 'early-bird', name: 'Early Bird', desc: 'A drink before 9:00 AM', target: 1, get: (s) => s.early },
  { id: 'afternoon', name: 'Afternoon Lift', desc: 'A drink between 2 and 5 PM', target: 1, get: (s) => s.afternoon },
  { id: 'journalist', name: 'Tasting Journalist', desc: 'Notes on 5 drinks', target: 5, get: (s) => s.notes },
  { id: 'quarter', name: 'Quarter Century', desc: '25 logged cups', target: 25, get: (s) => s.cups },
];
export function evaluate(entries, limit) {
  const stats = computeStats(entries, limit);
  const points = pointsBreakdown(stats);
  const achievements = ACHIEVEMENTS.map((a) => { const cur = a.get(stats); return { ...a, cur: Math.min(cur, a.target), unlocked: cur >= a.target }; });
  return { stats, points, lvl: levelFor(points.total), achievements };
}
export function companionMood(entries, iso, limit) {
  const l = entries[iso] || [];
  const mg = l.reduce((t, e) => t + (Number(e.caffeineMg) || 0), 0);
  const streak = streakEndingOn(entries, iso);
  const mood = !l.length ? 'sleepy' : mg >= limit * 0.85 ? 'mindful' : l.length >= 3 || streak >= 3 ? 'energized' : 'happy';
  return { mood, cups: l.length, mg, streak };
}
