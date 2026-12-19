import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import AuthScreen from './components/AuthScreen.jsx';
import Dashboard from './components/Dashboard.jsx';
import TaskModal from './components/TaskModal.jsx';
import ProfileModal from './components/ProfileModal.jsx';

export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('daymark-session')) || null; } catch { return null; }
  });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(Boolean(session));
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);

  useEffect(() => {
    if (!session?.token) { setTasks([]); setLoading(false); return; }
    let active = true;
    setLoading(true);
    api('/tasks', { token: session.token })
      .then(({ tasks: rows }) => { if (active) setTasks(rows); })
      .catch((e) => { if (active) { setError(e.message); if (e.message.includes('session')) signOut(); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [session?.token]);

  function saveSession(next) {
    localStorage.setItem('daymark-session', JSON.stringify(next));
    setSession(next);
    setError('');
  }
  function signOut() {
    localStorage.removeItem('daymark-session');
    setSession(null); setTasks([]); setModal(null);
  }
  async function createTask(values) {
    const { task } = await api('/tasks', { token: session.token, method: 'POST', body: JSON.stringify(values) });
    setTasks((current) => [task, ...current]); setModal(null);
  }
  async function updateTask(id, values) {
    const { task } = await api(`/tasks/${id}`, { token: session.token, method: 'PATCH', body: JSON.stringify(values) });
    setTasks((current) => current.map((item) => item._id === id ? task : item));
  }
  async function deleteTask(id) {
    await api(`/tasks/${id}`, { token: session.token, method: 'DELETE' });
    setTasks((current) => current.filter((item) => item._id !== id));
  }
  async function saveProfile(values) {
    const { user } = await api('/users/me', { token: session.token, method: 'PATCH', body: JSON.stringify(values) });
    saveSession({ ...session, user });
  }

  const summary = useMemo(() => ({ total: tasks.length, done: tasks.filter((t) => t.completed).length }), [tasks]);
  if (!session) return <AuthScreen onSignedIn={saveSession} />;
  if (loading) return <div className="loading-screen"><span className="loader" />Getting your day ready…</div>;

  return <>
    {error && <div className="toast toast-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    <Dashboard user={session.user} tasks={tasks} summary={summary} onAdd={() => setModal({ type: 'task' })}
      onEdit={(task) => setModal({ type: 'task', task })} onComplete={(task) => updateTask(task._id, { completed: !task.completed }).catch(() => {})}
      onDelete={(id) => deleteTask(id).catch(() => {})} onProfile={() => setModal({ type: 'profile' })} onSignOut={signOut} />
    {modal?.type === 'task' && <TaskModal task={modal.task} onClose={() => setModal(null)} onSave={modal.task ? (values) => updateTask(modal.task._id, values).then(() => setModal(null)) : createTask} />}
    {modal?.type === 'profile' && <ProfileModal user={session.user} token={session.token} onClose={() => setModal(null)} onSave={saveProfile} onSignOut={signOut} />}
  </>;
}
