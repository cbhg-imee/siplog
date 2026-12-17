import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, MailCheck } from 'lucide-react';
import Mascot from './MascotArt';
import { useAuth } from '../context/AuthContext';
import { ACCENTS, BASES, validTheme } from '../data/themes';
import { loadTheme, saveTheme } from '../utils/storage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LABELS = ['Too short', 'Okay', 'Good', 'Strong'];
const strength = (p) => (p.length < 6 ? 0 : 1 + (p.length >= 10 ? 1 : 0) + (/[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) ? 1 : 0));

function PasswordField({ label, value, onChange, autoComplete, children }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field"><span>{label}</span>
      <div className="pw-wrap">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
        <button type="button" className="eye-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {children}
    </label>
  );
}

export function SetupHint() {
  return (
    <div className="auth-page"><div className="card stack" style={{ maxWidth: 520 }}>
      <Mascot kind="cuppy" mood="mindful" size={90} bob />
      <h2 className="h2">Supabase isn’t configured yet</h2>
      <ol className="hint" style={{ lineHeight: 1.7 }}>
        <li>Copy <code>.env.example</code> to <code>.env</code>.</li>
        <li>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> from Supabase → Project Settings → API.</li>
        <li>Restart <code>npm run dev</code> (on Render, add them as environment variables and redeploy).</li>
      </ol>
    </div></div>
  );
}

// Shown after the user opens the reset link from their email
export function ResetPassword() {
  const { updatePassword, finishRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return setError('Password needs at least 6 characters.');
    if (password !== confirm) return setError('Passwords don’t match.');
    setBusy(true); setError('');
    try { await updatePassword(password); finishRecovery(); }
    catch (err) { setError(err.message || 'Could not update your password.'); }
    finally { setBusy(false); }
  };
  return (
    <div className="auth-page"><div className="card stack" style={{ maxWidth: 440, width: '100%' }}>
      <div className="row" style={{ justifyContent: 'center' }}><Mascot kind="bean" mood="happy" size={96} bob /></div>
      <h2 className="h2" style={{ justifyContent: 'center' }}>Set a new password</h2>
      <form className="auth-form" onSubmit={submit} noValidate>
        <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="add-btn" type="submit" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : null}Save new password</button>
      </form>
    </div></div>
  );
}

export default function AuthView() {
  const { signIn, signUp, resetPassword, pendingEmail, clearPending } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [theme, setTheme] = useState(loadTheme);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';
  const forgot = mode === 'forgot';

  useEffect(() => {
    if (!validTheme(theme)) return;
    document.documentElement.dataset.base = theme.base;
    document.documentElement.dataset.accent = theme.accent;
    saveTheme(theme);
  }, [theme]);

  const switchMode = (m) => { setMode(m); setError(''); setSent(false); setPassword(''); setConfirm(''); };
  const validate = () => {
    if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address.';
    if (forgot) return '';
    if (!register) return password ? '' : 'Enter your password.';
    if (username.trim().length < 2) return 'Pick a display name with at least 2 characters.';
    if (password.length < 6) return 'Password needs at least 6 characters.';
    if (password !== confirm) return 'Passwords don’t match.';
    return '';
  };
  const submit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return setError(v);
    setBusy(true); setError('');
    try {
      if (forgot) { await resetPassword(email.trim()); setSent(true); }
      else if (register) await signUp({ email: email.trim(), password, username: username.trim().slice(0, 20) });
      else await signIn({ email: email.trim(), password });
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  const s = strength(password);

  const brand = (mood) => (
    <div className="auth-brand">
      <div className="auth-logo"><Mascot kind="cuppy" mood="happy" size={40} />SipLog <span className="pill-2027 num">{new Date().getFullYear()}</span></div>
      <Mascot kind="bean" mood={mood} size={150} bob className="auth-hero" />
      <p>Track every coffee and matcha, one cozy sip at a time.</p>
      <div className="dot-row" aria-label="Theme">
        {BASES.map((b) => <button key={b.id} type="button" className={`theme-dot ${theme.base === b.id ? 'on' : ''}`} style={{ background: b.colors[0] }} onClick={() => setTheme({ ...theme, base: b.id })} aria-label={`${b.name} base`} />)}
        <span className="dot-gap" />
        {ACCENTS.map((a) => <button key={a.id} type="button" className={`theme-dot ${theme.accent === a.id ? 'on' : ''}`} style={{ background: a.colors[0] }} onClick={() => setTheme({ ...theme, accent: a.id })} aria-label={`${a.name} accent`} />)}
      </div>
    </div>
  );

  if (pendingEmail) {
    return (
      <div className="auth-page"><div className="auth-card">
        {brand('happy')}
        <div className="auth-form-panel" style={{ justifyContent: 'center', textAlign: 'center', alignItems: 'center' }}>
          <MailCheck size={44} color="var(--accent-text)" />
          <h2>Check your inbox to verify your email</h2>
          <p className="hint">We sent a confirmation link to <strong>{pendingEmail}</strong>. Open it, then come back and log in.</p>
          <button className="add-btn small" onClick={() => { clearPending(); switchMode('login'); }}>Back to log in</button>
        </div>
      </div></div>
    );
  }

  return (
    <div className="auth-page"><div className="auth-card">
      {brand(register ? 'energized' : forgot ? 'mindful' : 'happy')}
      <div className="auth-form-panel">
        <div className="seg-control" role="tablist">
          <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => switchMode('login')}>Log in</button>
          <button role="tab" aria-selected={register} className={register ? 'on' : ''} onClick={() => switchMode('register')}>Create account</button>
        </div>
        <h2>{forgot ? 'Reset your password' : register ? 'Start your sip journal' : 'Welcome back'}</h2>
        {forgot && <p className="hint" style={{ marginTop: -6 }}>Enter your email and we’ll send you a link to choose a new password.</p>}
        {forgot && sent ? (
          <div className="stack">
            <MailCheck size={40} color="var(--accent-text)" />
            <p className="hint">If an account exists for <strong>{email.trim()}</strong>, a reset link is on its way. Check your inbox and spam folder.</p>
            <button className="add-btn small" onClick={() => switchMode('login')}>Back to log in</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit} noValidate>
            {register && <label className="field"><span>Display name</span><input value={username} maxLength={20} onChange={(e) => setUsername(e.target.value)} autoComplete="nickname" /></label>}
            <label className="field"><span>Email address</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
            {!forgot && (
              <PasswordField label="Password" value={password} onChange={setPassword} autoComplete={register ? 'new-password' : 'current-password'}>
                {register && <span className="strength"><span className="bar"><span className="seg coffee" style={{ width: `${(s / 3) * 100}%` }} /></span>{password ? LABELS[s] : 'At least 6 characters'}</span>}
              </PasswordField>
            )}
            {register && <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" />}
            {mode === 'login' && <button type="button" className="link-btn" style={{ alignSelf: 'flex-end', marginTop: -6 }} onClick={() => switchMode('forgot')}>Forgot password?</button>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="add-btn" type="submit" disabled={busy}>
              {busy ? <Loader2 size={18} className="spin" /> : null}{forgot ? 'Send reset link' : register ? 'Create account' : 'Log in'}
            </button>
          </form>
        )}
        {!(forgot && sent) && (
          <p className="auth-switch">
            {forgot ? 'Remembered it? ' : register ? 'Already have an account? ' : 'New to SipLog? '}
            <button className="link-btn" type="button" onClick={() => switchMode(register || forgot ? 'login' : 'register')}>{register || forgot ? 'Log in' : 'Create an account'}</button>
          </p>
        )}
      </div>
    </div></div>
  );
}