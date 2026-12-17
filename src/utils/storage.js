const EK = 'cupcal2027:entries';
const SK = 'cupcal2027:settings';
export const DEFAULT_SETTINGS = { limit: 400, currency: '₱', defaultCategory: 'coffee' };
const read = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const CK = 'cupcal2027:sidebarCollapsed';
export const loadCollapsed = () => read(CK, false) === true; // defaults to expanded
export const saveCollapsed = (v) => { try { localStorage.setItem(CK, JSON.stringify(v)); } catch {} };
const PK = 'cupcal2027:profile', TK = 'cupcal2027:theme', SK2 = 'cupcal2027:seenAchievementIds';
export const DEFAULT_PROFILE = { username: 'Sipper', status: 'Slow morning sip', favorite: 'Iced Matcha Latte', bio: '', avatar: 'cuppy' };
export const DEFAULT_THEME = { base: 'oat', accent: 'classic' };
export const loadProfile = () => ({ ...DEFAULT_PROFILE, ...read(PK, {}) });
export const loadTheme = () => ({ ...DEFAULT_THEME, ...read(TK, {}) });
export const loadSeen = () => { const v = read(SK2, []); return Array.isArray(v) ? v : []; };
export const saveProfile = (v) => { try { localStorage.setItem(PK, JSON.stringify(v)); } catch {} };
export const saveTheme = (v) => { try { localStorage.setItem(TK, JSON.stringify(v)); } catch {} };
export const saveSeen = (v) => { try { localStorage.setItem(SK2, JSON.stringify(v)); } catch {} };
export const loadEntries = () => read(EK, {});
export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...read(SK, {}) });
export const saveEntries = (v) => { try { localStorage.setItem(EK, JSON.stringify(v)); } catch {} };
export const saveSettings = (v) => { try { localStorage.setItem(SK, JSON.stringify(v)); } catch {} };

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}
export const exportJSON = (entries, settings, extra = {}) =>
  download('siplog.json', JSON.stringify({ entries, settings, ...extra }, null, 2), 'application/json');
export function exportCSV(entries) {
  const cols = ['date','time','category','drinkType','temperature','size','caffeineMg','sugarG','price','notes'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = Object.entries(entries).flatMap(([date, l]) => l.map((e) => cols.map((c) => q(c === 'date' ? date : e[c])).join(',')));
  download('siplog.csv', [cols.join(','), ...rows].join('\n'), 'text/csv');
}
export async function importJSON(file) {
  const data = JSON.parse(await file.text());
  const entries = data.entries ?? data;
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Not a valid backup file.');
  for (const [k, v] of Object.entries(entries)) if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !Array.isArray(v)) throw new Error('Backup has unexpected structure.');
  return { entries, settings: data.settings, profile: data.profile, themeConfig: data.themeConfig };
}
