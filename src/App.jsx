import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import CalendarView from './components/CalendarView';
import StatisticsView from './components/StatisticsView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import AddDrinkModal from './components/AddDrinkModal';
import AchievementToast from './components/AchievementToast';
import Mascot from './components/MascotArt';
import AuthView, { SetupHint, ResetPassword } from './components/AuthView';
import { useAuth } from './context/AuthContext';
import { isSupabaseConfigured } from './lib/supabase';
import * as db from './utils/db';
import { loadEntries, loadSettings, loadProfile, loadTheme, loadSeen, loadCollapsed, saveCollapsed, saveTheme, DEFAULT_SETTINGS, DEFAULT_PROFILE } from './utils/storage';
import { generateSample } from './data/drinks';
import { evaluate, companionMood } from './utils/gamification';
import { getTodayISO } from './utils/calendar';

const TITLES = { calendar: 'Calendar', stats: 'Statistics', profile: 'Profile & Badges', settings: 'Settings' };
const flagKey = (id) => `cupcal2027:importDismissed:${id}`;
const getFlag = (id) => { try { return !!localStorage.getItem(flagKey(id)); } catch { return false; } };
const setFlag = (id) => { try { localStorage.setItem(flagKey(id), '1'); } catch {} };
const applyTheme = (t) => { document.documentElement.dataset.base = t.base; document.documentElement.dataset.accent = t.accent; };

function Splash({ text }) {
  return <div className="splash"><Mascot kind="cuppy" mood="sleepy" size={84} bob /><p>{text}</p></div>;
}

function SipLogApp({ user, signOut }) {
  const [tab, setTab] = useState('calendar');
  const [entries, setEntries] = useState({});
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [theme, setTheme] = useState(loadTheme);
  const [seen, setSeen] = useState([]);
  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const [selected, setSelected] = useState(getTodayISO); // starts on the real local date
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [syncError, setSyncError] = useState('');
  const [offer, setOffer] = useState(false);
  const snap = useRef(new Map());
  const chain = useRef(Promise.resolve());
  const legacy = useRef(null);
  if (legacy.current === null) legacy.current = { entries: loadEntries(), settings: loadSettings(), profile: loadProfile(), theme: loadTheme(), seen: loadSeen() };

  useEffect(() => {
    let alive = true;
    setReady(false); setLoadError('');
    db.loadAll(user).then((d) => {
      if (!alive) return;
      snap.current = db.snapshotOf(d.entries);
      setEntries(d.entries); setSettings(d.settings); setProfile(d.profile); setTheme(d.theme); setSeen(d.seen);
      setOffer(!Object.keys(d.entries).length && Object.keys(legacy.current.entries).length > 0 && !getFlag(user.id));
      setReady(true);
    }).catch((e) => alive && setLoadError(e.message || 'Could not load your data.'));
    return () => { alive = false; };
  }, [user, retry]);

  useEffect(() => {
    if (!ready) return;
    chain.current = chain.current.then(async () => {
      try { snap.current = await db.syncEntries(user.id, snap.current, entries); setSyncError(''); }
      catch (e) { setSyncError(e.message || 'Sync failed'); }
    });
  }, [entries, ready, user.id]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      Promise.all([db.saveProfile(user.id, profile, seen), db.saveSettings(user.id, settings, theme)])
        .then(() => setSyncError('')).catch((e) => setSyncError(e.message || 'Sync failed'));
    }, 600);
    return () => clearTimeout(t);
  }, [profile, seen, settings, theme, ready, user.id]);

  useEffect(() => saveCollapsed(collapsed), [collapsed]);
  useEffect(() => { saveTheme(theme); applyTheme(theme); }, [theme]);

  const g = useMemo(() => evaluate(entries, settings.limit), [entries, settings.limit]);
  useEffect(() => {
    const ids = g.achievements.filter((a) => a.unlocked).map((a) => a.id);
    setSeen((s) => (ids.every((i) => s.includes(i)) ? s : [...new Set([...s, ...ids])]));
  }, [g]);

  // Companion always tracks the real local "today", in any year
  const companion = companionMood(entries, getTodayISO(), settings.limit);

  const save = (entry) => {
    const list = [...(entries[selected] || []).filter((e) => e.id !== entry.id), entry].sort((a, b) => a.time.localeCompare(b.time));
    const next = { ...entries, [selected]: list };
    const after = evaluate(next, settings.limit);
    const fresh = after.achievements.filter((a) => a.unlocked && !seen.includes(a.id));
    const t = [];
    if (after.lvl.level > g.lvl.level) t.push({ id: `lv${after.lvl.level}${Date.now()}`, title: `Level up! Lv. ${after.lvl.level}`, text: after.lvl.name });
    fresh.forEach((a) => t.push({ id: `${a.id}${Date.now()}`, title: 'Badge unlocked', text: a.name }));
    setEntries(next);
    if (fresh.length) setSeen([...new Set([...seen, ...fresh.map((a) => a.id)])]);
    if (t.length) setToasts((x) => [...x, ...t]);
    setModal(null);
  };
  const remove = (entry) => {
    if (!window.confirm(`Delete ${entry.drinkType}?`)) return;
    setEntries((all) => {
      const next = (all[selected] || []).filter((e) => e.id !== entry.id);
      const copy = { ...all };
      if (next.length) copy[selected] = next; else delete copy[selected];
      return copy;
    });
  };
  const dismiss = useCallback((id) => setToasts((x) => x.filter((t) => t.id !== id)), []);

  const importLocal = () => {
    const L = legacy.current;
    setEntries(L.entries); setSettings(L.settings); setProfile(L.profile); setTheme(L.theme); setSeen(L.seen);
    setFlag(user.id); setOffer(false);
  };

  if (loadError) {
    return (
      <div className="splash"><Mascot kind="cuppy" mood="mindful" size={84} bob /><p>{loadError}</p>
        <div className="row"><button className="add-btn small" onClick={() => setRetry((n) => n + 1)}>Try again</button><button className="link-btn" onClick={signOut}>Log out</button></div>
      </div>
    );
  }
  if (!ready) return <Splash text="Loading your SipLog…" />;

  return (
    <div className={`app ${collapsed ? 'collapsed' : ''}`}>
      <Sidebar tab={tab} onChange={setTab} avatar={profile.avatar} companion={companion} when="today" collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="main">
        <TopBar title={TITLES[tab]} theme={theme} setTheme={setTheme} g={g} profile={profile} onProfile={() => setTab('profile')} onAdd={() => { setTab('calendar'); setModal({}); }} collapsed={collapsed} onToggleSidebar={() => setCollapsed((c) => !c)} user={user} onSignOut={signOut} />
        <main className="content">
          {offer && (
            <div className="banner">
              <Mascot kind={profile.avatar} mood="happy" size={44} />
              <p>We found logs saved in this browser. Import them into your account?</p>
              <button className="add-btn small" onClick={importLocal}>Import Local Logs</button>
              <button className="link-btn" onClick={() => { setFlag(user.id); setOffer(false); }}>Dismiss</button>
            </div>
          )}
          {syncError && <div className="banner error"><p>Couldn’t sync to the cloud: {syncError}. Your next change will retry.</p></div>}
          {tab === 'calendar' && <CalendarView entries={entries} settings={settings} selected={selected} setSelected={setSelected} onEdit={(e) => setModal({ editing: e })} onDelete={remove} avatar={profile.avatar} />}
          {tab === 'stats' && <StatisticsView entries={entries} settings={settings} avatar={profile.avatar} />}
          {tab === 'profile' && <ProfileView profile={profile} setProfile={setProfile} g={g} email={user.email} />}
          {tab === 'settings' && <SettingsView settings={settings} setSettings={setSettings} entries={entries} setEntries={setEntries} loadSample={() => setEntries(generateSample(Number(selected.slice(0, 4))))} theme={theme} setTheme={setTheme} profile={profile} setProfile={setProfile} user={user} onSignOut={signOut} />}
        </main>
      </div>
      <BottomNav tab={tab} onChange={setTab} />
      {modal && <AddDrinkModal date={selected} editing={modal.editing} settings={settings} onSave={save} onClose={() => setModal(null)} />}
      <AchievementToast toasts={toasts} avatar={profile.avatar} onDismiss={dismiss} />
    </div>
  );
}

export default function App() {
  const { user, authLoading, signOut, recovery } = useAuth();
  useEffect(() => { applyTheme(loadTheme()); }, []);
  if (!isSupabaseConfigured) return <SetupHint />;
  if (authLoading) return <Splash text="Warming up your SipLog…" />;
  if (user && recovery) return <ResetPassword />;
  if (!user) return <AuthView />;
  return <SipLogApp key={user.id} user={user} signOut={signOut} />;
}