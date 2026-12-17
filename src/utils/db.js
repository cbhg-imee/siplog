import { supabase } from '../lib/supabase';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_THEME } from './storage';

const CHUNK = 500;
const chunks = (arr) => Array.from({ length: Math.ceil(arr.length / CHUNK) }, (_, i) => arr.slice(i * CHUNK, (i + 1) * CHUNK));
const check = ({ error }) => { if (error) throw error; };

const toRow = (uid, date, e) => ({
  user_id: uid, id: e.id, entry_date: date, category: e.category, drink_type: e.drinkType,
  temperature: e.temperature, size: e.size, time: e.time || '12:00',
  caffeine_mg: Number(e.caffeineMg) || 0, sugar_g: Number(e.sugarG) || 0, price: Number(e.price) || 0, notes: e.notes || '',
});
const fromRow = (r) => ({
  id: r.id, category: r.category, drinkType: r.drink_type, temperature: r.temperature, size: r.size,
  time: String(r.time || '12:00').slice(0, 5), caffeineMg: r.caffeine_mg, sugarG: r.sugar_g, price: Number(r.price), notes: r.notes || '',
});

async function fetchEntries(uid) {
  const out = {};
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('drink_entries').select('*').eq('user_id', uid)
      .order('entry_date').order('time').range(from, from + 999);
    if (error) throw error;
    data.forEach((r) => (out[r.entry_date] ||= []).push(fromRow(r)));
    if (data.length < 1000) break;
  }
  return out;
}

export async function loadAll(user) {
  const [entries, p, s] = await Promise.all([
    fetchEntries(user.id),
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle(),
  ]);
  check(p); check(s);
  let profile = p.data, settings = s.data;
  if (!profile) { // first-login fallback if the signup trigger didn't run
    const r = await supabase.from('profiles').upsert({ id: user.id, username: (user.user_metadata?.username || DEFAULT_PROFILE.username).slice(0, 20) }).select().single();
    check(r); profile = r.data;
  }
  if (!settings) {
    const r = await supabase.from('user_settings').upsert({ user_id: user.id }).select().single();
    check(r); settings = r.data;
  }
  return {
    entries,
    profile: { username: profile.username, status: profile.status, favorite: profile.favorite, bio: profile.bio, avatar: profile.avatar },
    seen: profile.seen_achievement_ids || [],
    settings: { limit: settings.daily_limit, currency: settings.currency, defaultCategory: settings.default_category },
    theme: { base: settings.theme_base || DEFAULT_THEME.base, accent: settings.theme_accent || DEFAULT_THEME.accent },
  };
}

export const snapshotOf = (entries) => {
  const m = new Map();
  for (const [d, l] of Object.entries(entries)) for (const e of l) m.set(e.id, JSON.stringify([d, e]));
  return m;
};

// Pushes only what changed since `prev` (a snapshot Map) and returns the new snapshot.
export async function syncEntries(uid, prev, entries) {
  const next = snapshotOf(entries), up = [], del = [];
  for (const [d, l] of Object.entries(entries)) for (const e of l) if (prev.get(e.id) !== next.get(e.id)) up.push(toRow(uid, d, e));
  for (const id of prev.keys()) if (!next.has(id)) del.push(id);
  for (const c of chunks(up)) check(await supabase.from('drink_entries').upsert(c, { onConflict: 'user_id,id' }));
  for (const c of chunks(del)) check(await supabase.from('drink_entries').delete().eq('user_id', uid).in('id', c));
  return next;
}

export async function saveProfile(uid, profile, seen) {
  check(await supabase.from('profiles').upsert({
    id: uid, username: (profile.username || '').trim().slice(0, 20) || DEFAULT_PROFILE.username,
    status: profile.status || '', favorite: profile.favorite, bio: profile.bio || '', avatar: profile.avatar, seen_achievement_ids: seen,
  }));
}
export async function saveSettings(uid, settings, theme) {
  check(await supabase.from('user_settings').upsert({
    user_id: uid, daily_limit: Math.round(settings.limit) || DEFAULT_SETTINGS.limit, currency: settings.currency,
    default_category: settings.defaultCategory, theme_base: theme.base, theme_accent: theme.accent,
  }));
}