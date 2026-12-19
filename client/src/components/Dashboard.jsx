import { useMemo, useState } from 'react';
import { AlarmClock, Bell, CalendarDays, Check, CheckCheck, ChevronDown, CircleHelp, Clock3, FolderOpen, LayoutGrid, ListTodo, LogOut, Plus, Search, Settings2, SlidersHorizontal, Sparkles, UserRound } from 'lucide-react';

const filters = [
  { id: 'all', label: 'All tasks', icon: LayoutGrid },
  { id: 'pending', label: 'Pending', icon: ListTodo },
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', icon: Clock3 },
  { id: 'overdue', label: 'Overdue', icon: AlarmClock },
  { id: 'completed', label: 'Completed', icon: CheckCheck }
];
const todayKey = (value) => value && new Date(value).toDateString() === new Date().toDateString();
const dateLabel = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (date.toDateString() === new Date().toDateString()) return `Today, ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

export default function Dashboard({ user, tasks, summary, onAdd, onEdit, onComplete, onDelete, onProfile, onSignOut }) {
  const [filter, setFilter] = useState('all');
  const [priority, setPriority] = useState('all');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const now = new Date();
  const dueToday = tasks.filter((t) => !t.completed && todayKey(t.dueAt)).length;
  const upcomingCount = tasks.filter((t) => !t.completed && t.dueAt && new Date(t.dueAt) > now).length;
  const overdueCount = tasks.filter((t) => !t.completed && t.dueAt && new Date(t.dueAt) < now).length;
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesQuery = `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesPriority = priority === 'all' || task.priority === priority;
    const matchesFilter = filter === 'all' || (filter === 'pending' && !task.completed) ||
      (filter === 'today' && !task.completed && todayKey(task.dueAt)) ||
      (filter === 'upcoming' && !task.completed && task.dueAt && new Date(task.dueAt) > now) ||
      (filter === 'overdue' && !task.completed && task.dueAt && new Date(task.dueAt) < now) ||
      (filter === 'completed' && task.completed);
    return matchesQuery && matchesPriority && matchesFilter;
  }), [tasks, query, priority, filter]);

  const heading = filters.find((item) => item.id === filter)?.label || 'All tasks';
  const formattedDate = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const progress = summary.total ? Math.round(summary.done / summary.total * 100) : 0;

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand sidebar-brand" href="#home"><span className="brand-mark"><Check size={16} strokeWidth={3} /></span>daymark<span className="brand-dot">.</span></a>
      <div className="workspace-label">WORKSPACE <button aria-label="Workspace options"><ChevronDown size={13} /></button></div>
      <button className="workspace-select"><span className="workspace-avatar">{(user.name || 'Y')[0].toUpperCase()}</span><span><strong>{user.name.split(' ')[0]}’s space</strong><small>Personal workspace</small></span><ChevronDown size={15} /></button>
      <div className="sidebar-section-label">YOUR DAY</div>
      <nav className="nav-list" aria-label="Task views">{filters.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{id === 'today' && dueToday > 0 && <span className="nav-count">{dueToday}</span>}</button>)}</nav>
      <div className="sidebar-divider" />
      <div className="sidebar-section-label">QUICK VIEW</div>
      <button className="quick-row quick-button" onClick={() => setFilter('overdue')}><span className="quick-icon amber"><AlarmClock size={15} /></span><span>Overdue</span><span className="quick-number">{overdueCount}</span></button>
      <button className="quick-row quick-button" onClick={() => setFilter('upcoming')}><span className="quick-icon green"><CalendarDays size={15} /></span><span>Coming up</span><span className="quick-number">{upcomingCount}</span></button>
      <div className="sidebar-spacer" />
      <div className="sidebar-quote"><Sparkles size={14} /><p>“You don’t have to see the whole staircase. Just take the first step.”</p><span>— MARTIN LUTHER KING JR.</span></div>
      <button className="profile-button" onClick={() => setMenuOpen(!menuOpen)}><span className="profile-avatar">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span className="profile-meta"><strong>{user.name}</strong><small>{user.email}</small></span><Settings2 size={16} /></button>
      {menuOpen && <div className="user-menu"><button onClick={onProfile}><UserRound size={15} /> Profile & settings</button><button onClick={onSignOut}><LogOut size={15} /> Sign out</button></div>}
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>My tasks</strong></div><div className="top-actions"><div className="date-chip"><CalendarDays size={15} />{formattedDate}</div><button className="icon-button" aria-label="Help"><CircleHelp size={18} /></button><button className="top-avatar" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open account menu">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</button></div></header>
      <div className="content-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> YOUR PERSONAL DASHBOARD</div><h1>{filter === 'today' ? 'Today, at a glance.' : `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}.`}</h1><p>A clear mind starts with a clear list. Here’s where you are.</p></div><button className="button button-primary add-button" onClick={onAdd}><Plus size={17} /> Add a task</button></section>

        <section className="stat-grid" aria-label="Task summary">
          <article className="stat-card"><div className="stat-top"><span className="stat-label">TOTAL TASKS</span><span className="stat-icon violet"><ListTodo size={17} /></span></div><strong className="stat-value">{summary.total.toString().padStart(2, '0')}</strong><span className="stat-foot">Everything on your list</span></article>
          <article className="stat-card"><div className="stat-top"><span className="stat-label">COMPLETED</span><span className="stat-icon green"><CheckCheck size={17} /></span></div><strong className="stat-value">{summary.done.toString().padStart(2, '0')}</strong><span className="stat-foot">One step at a time</span></article>
          <article className="stat-card"><div className="stat-top"><span className="stat-label">DUE TODAY</span><span className="stat-icon amber"><Bell size={17} /></span></div><strong className="stat-value">{dueToday.toString().padStart(2, '0')}</strong><span className="stat-foot">Keep today in focus</span></article>
          <article className="stat-card progress-card"><div className="stat-top"><span className="stat-label">YOUR PROGRESS</span><span className="stat-progress-text">{progress}%</span></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><span className="stat-foot">A little progress goes a long way</span></article>
        </section>

        <section className="task-panel">
          <div className="task-panel-heading"><div><div className="section-kicker">YOUR LIST</div><h2>{heading}<span className="heading-count">{visibleTasks.length}</span></h2></div><button className="button button-outline" onClick={onAdd}><Plus size={16} /> New task</button></div>
          <div className="toolbar"><label className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your tasks..." aria-label="Search tasks" />{query && <button onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label><label className="filter-select"><SlidersHorizontal size={15} /><select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority"><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><ChevronDown size={14} /></label></div>
          <div className="task-list">
            {visibleTasks.length ? visibleTasks.map((task) => {
              const late = !task.completed && task.dueAt && new Date(task.dueAt) < now;
              return <article className={`task-row ${task.completed ? 'task-is-done' : ''}`} key={task._id}>
                <button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => onComplete(task)} aria-label={task.completed ? 'Reopen task' : 'Mark complete'}>{task.completed && <Check size={13} strokeWidth={3} />}</button>
                <button className="task-copy" onClick={() => onEdit(task)}><span className="task-title">{task.title}</span>{task.description && <span className="task-description">{task.description}</span>}</button>
                <span className={`priority-pill ${task.priority}`}><span />{task.priority}</span>
                <span className={`task-due ${late ? 'late' : ''}`}>{task.dueAt ? <><CalendarDays size={13} />{dateLabel(task.dueAt)}{late && <span className="overdue-word">OVERDUE</span>}</> : <span className="no-date">No due date</span>}</span>
                <div className="task-actions"><button onClick={() => onEdit(task)} aria-label="Edit task"><Settings2 size={15} /></button><button onClick={() => { if (window.confirm('Delete this task?')) onDelete(task._id); }} aria-label="Delete task">×</button></div>
              </article>;
            }) : <div className="empty-state"><div className="empty-illustration"><FolderOpen size={26} /></div><h3>{query ? 'No tasks match your search.' : 'A fresh page.'}</h3><p>{query ? 'Try another phrase or clear your search.' : filter === 'completed' ? 'Tasks you finish will find a home here.' : 'Add a task to give your day a little direction.'}</p>{!query && filter !== 'completed' && <button className="button button-primary" onClick={onAdd}><Plus size={16} /> Add your first task</button>}</div>}
          </div>
          <div className="list-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><span><span className="list-footer-dot" /> Everything is saved</span></div>
        </section>
        <footer className="main-footer"><span>DAYMARK <span className="brand-dot">.</span> &nbsp; MAKE TODAY COUNT.</span><span>{summary.done} of {summary.total} tasks complete</span></footer>
      </div>
    </main>
  </div>;
}
