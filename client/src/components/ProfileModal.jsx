import { useState } from 'react';
import { api } from '../api.js';
import { Check, KeyRound, LogOut, UserRound, X } from 'lucide-react';

export default function ProfileModal({ user, token, onClose, onSave, onSignOut }) {
  const [name, setName] = useState(user.name);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function saveName(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { await onSave({ name }); setMessage('Your profile is up to date.'); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function changePassword(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await api('/users/password', { token, method: 'PATCH', body: JSON.stringify(passwords) });
      setMessage(result.message); setPasswords({ currentPassword: '', newPassword: '' });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal-card profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <header className="modal-header"><div><span className="eyebrow"><UserRound size={13} /> YOUR ACCOUNT</span><h2 id="profile-title">Profile & settings</h2></div><button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
      <div className="profile-identity"><span className="profile-avatar large">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div>
      <form className="modal-form profile-form" onSubmit={saveName}><label>Display name<input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={60} required /></label><button className="button button-outline" disabled={busy}>Save profile <Check size={15} /></button></form>
      <div className="modal-divider" />
      <form className="modal-form" onSubmit={changePassword}><div className="form-section-title"><KeyRound size={15} /> Change password</div><label>Current password<input type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required /></label><label>New password<input type="password" autoComplete="new-password" minLength={8} maxLength={72} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="At least 8 characters" required /></label><button className="button button-primary" disabled={busy}>Update password <Check size={15} /></button></form>
      {message && <p className="form-success" role="status">{message}</p>}{error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-divider" /><button className="signout-link" onClick={onSignOut}><LogOut size={15} /> Sign out of Daymark</button>
    </section>
  </div>;
}
