export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const WEEKDAYS = ['M','T','W','T','F','S','S'];
export const pad = (n) => String(n).padStart(2, '0');

// All date math uses local-time Date objects, so leap years and DST behave correctly.
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const getTodayISO = () => iso(new Date()); // local date, not UTC
export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
export const addDays = (s, n) => { const d = parseISO(s); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
export const shiftMonth = (y, m, delta) => { const d = new Date(y, m + delta, 1); return { year: d.getFullYear(), month: d.getMonth() }; };

// Monday-first grid: leading nulls, then real days
export function monthGrid(y, m) {
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const cells = Array(lead).fill(null);
  for (let d = 1; d <= daysInMonth(y, m); d++) cells.push({ day: d, iso: iso(new Date(y, m, d)) });
  return cells;
}

export const weekStartISO = (s) => addDays(s, -((parseISO(s).getDay() + 6) % 7));

// Range for a timeframe around an anchor date → [startISO, endISO] (inclusive)
export function rangeFor(tf, anchor) {
  const d = parseISO(anchor);
  if (tf === 'week') { const s = weekStartISO(anchor); return [s, addDays(s, 6)]; }
  if (tf === 'month') return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
  return [iso(new Date(d.getFullYear(), 0, 1)), iso(new Date(d.getFullYear(), 11, 31))];
}
export function stepAnchor(tf, anchor, delta) {
  const d = parseISO(anchor);
  if (tf === 'week') return addDays(anchor, 7 * delta);
  if (tf === 'month') return iso(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  return iso(new Date(d.getFullYear() + delta, 0, 1));
}
export function rangeLabel(tf, anchor) {
  const d = parseISO(anchor);
  if (tf === 'year') return String(d.getFullYear());
  if (tf === 'month') return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
  const [a, b] = rangeFor('week', anchor).map(parseISO);
  const md = { month: 'short', day: 'numeric' };
  const f = (x, o) => x.toLocaleString('en', o);
  return a.getFullYear() === b.getFullYear()
    ? `${f(a, md)} – ${f(b, md)}, ${b.getFullYear()}`
    : `${f(a, { ...md, year: 'numeric' })} – ${f(b, { ...md, year: 'numeric' })}`;
}
// Inclusive day count between two ISO dates (UTC math avoids DST drift)
export const daysBetween = (a, b) => {
  const u = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  return u(b) - u(a) + 1;
};
export const prettyDate = (s) => {
  const d = parseISO(s);
  const o = { weekday: 'long', month: 'long', day: 'numeric' };
  if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
  return d.toLocaleString('en', o);
};
export const flatten = (entries) => Object.entries(entries).flatMap(([date, l]) => l.map((e) => ({ ...e, date })));