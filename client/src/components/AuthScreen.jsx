import { useEffect, useState } from 'react';
import { ArrowRight, Check, Circle, LockKeyhole, Sparkles } from 'lucide-react';
import { api } from '../api.js';

export default function AuthScreen({ onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [serverReady, setServerReady] = useState(null);
  const registering = mode === 'register';

  useEffect(() => {
    let active = true;
    api('/health').then(() => { if (active) setServerReady(true); })
      .catch(() => { if (active) setServerReady(false); });
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      onSignedIn(result);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <section className="auth-story">
      <a className="brand brand-light" href="#home"><span className="brand-mark"><Check size={17} strokeWidth={3} /></span>daymark<span className="brand-dot">.</span></a>
      <div className="story-copy">
        <span className="eyebrow eyebrow-light"><Sparkles size={14} /> A little more focus, every day</span>
        <h1>Make room for<br /><em>what matters.</em></h1>
        <p>Your plans, your pace. A calmer way to keep your day moving.</p>
        <div className="story-preview">
          <div className="preview-top"><span>Today’s focus</span><span className="preview-count">02 / 04</span></div>
          <div className="preview-task"><span className="preview-check"><Check size={13} /></span><span className="preview-done">Review project notes</span></div>
          <div className="preview-task"><span className="preview-circle"><Circle size={17} /></span><span>Take a proper lunch break</span><span className="priority-mini">TODAY</span></div>
          <div className="preview-task"><span className="preview-circle"><Circle size={17} /></span><span>Send the first draft</span></div>
          <div className="preview-bottom"><span>Small steps count.</span><span>✦</span></div>
        </div>
      </div>
      <div className="story-footer"><span>YOUR SPACE TO GET THINGS DONE</span><span>01 — 03</span></div>
      <div className="story-orb orb-one" /><div className="story-orb orb-two" />
    </section>

    <section className="auth-panel">
      <div className="auth-mobile-brand"><a className="brand" href="#home"><span className="brand-mark"><Check size={17} strokeWidth={3} /></span>daymark<span className="brand-dot">.</span></a></div>
      <div className="auth-form-wrap">
        <div className="auth-heading"><span className="eyebrow"><LockKeyhole size={13} /> YOUR PERSONAL WORKSPACE</span>
          <h2>{registering ? 'Start with a fresh page.' : 'Welcome back.'}</h2>
          <p>{registering ? 'Create an account and make today count.' : 'Sign in and pick up right where you left off.'}</p>
        </div>
        {serverReady === false && <div className="server-notice" role="status"><strong>App server is not connected.</strong><span>Run <code>npm run dev</code> from the project folder. Check that MongoDB is running and <code>server/.env</code> is configured.</span><button type="button" onClick={() => { setServerReady(null); api('/health').then(() => setServerReady(true)).catch(() => setServerReady(false)); }}>Try again</button></div>}
        <form className="auth-form" onSubmit={submit}>
          {registering && <label>Your name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="How should we call you?" required minLength={2} maxLength={60} /></label>}
          <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} required minLength={registering ? 8 : undefined} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'One moment…' : registering ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <div className="auth-switch">{registering ? 'Already have an account?' : 'New around here?'} <button onClick={() => { setMode(registering ? 'login' : 'register'); setError(''); }}>{registering ? 'Sign in' : 'Create an account'}</button></div>
        <div className="auth-note"><span className="privacy-dot" /> Your tasks stay private to your account.</div>
      </div>
      <div className="auth-panel-footer">DAYMARK <span>•</span> YOUR DAY, IN YOUR HANDS</div>
    </section>
  </main>;
}
