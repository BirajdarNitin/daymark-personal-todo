import { useEffect, useState } from 'react';
import { CalendarClock, Check, X } from 'lucide-react';

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueAt: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (task) setForm({ title: task.title, description: task.description || '', priority: task.priority, dueAt: toLocalInput(task.dueAt) }); }, [task]);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await onSave({ ...form, dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : null }); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal-card task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <header className="modal-header"><div><span className="eyebrow">A LITTLE MORE CLARITY</span><h2 id="task-modal-title">{task ? 'Edit your task' : 'Make a new plan'}</h2></div><button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
      <form onSubmit={submit} className="modal-form">
        <label>Task title<input autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to get done?" maxLength={120} required /></label>
        <label>Description <span className="optional-label">OPTIONAL</span><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add a few details..." rows={3} maxLength={2000} /></label>
        <div className="form-two-col"><label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Due date & time <span className="optional-label">OPTIONAL</span><span className="date-input-wrap"><CalendarClock size={15} /><input type="datetime-local" value={form.dueAt} onChange={(e) => setForm({ ...form, dueAt: e.target.value })} /></span></label></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : <>{task ? 'Save changes' : 'Add to my list'} <Check size={16} /></>}</button></div>
      </form>
    </section>
  </div>;
}
