import { useState, useEffect } from 'react'

function App() {
  // 1. States mte3 Inputs
  const [taskInput, setTaskInput] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [category, setCategory] = useState('Personal')

  // States mte3 Date (Jours, Mois, Années)
  const [selectedDay, setSelectedDay] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedYear, setSelectedYear] = useState('')

  // 2. State mte3 Search Query
  const [searchQuery, setSearchQuery] = useState('')

  // 3. State mte3 Dark Mode
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme_mode') === 'dark'
  })

  // 4. State mte3 les tasks (Read from LocalStorage)
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('my_tasks')
    return savedTasks ? JSON.parse(savedTasks) : []
  })

  // 5. State mte3 Editing
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')

  // 6. State mte3 Filtre Status ('all' | 'active' | 'completed')
  const [filter, setFilter] = useState('all')

  // Save Tasks & Theme to LocalStorage
  useEffect(() => {
    localStorage.setItem('my_tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('theme_mode', darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Génération des listes lel Jours, Mois, Années
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const months = [
    { value: '01', name: 'Janvier' },
    { value: '02', name: 'Février' },
    { value: '03', name: 'Mars' },
    { value: '04', name: 'Avril' },
    { value: '05', name: 'Mai' },
    { value: '06', name: 'Juin' },
    { value: '07', name: 'Juillet' },
    { value: '08', name: 'Août' },
    { value: '09', name: 'Septembre' },
    { value: '10', name: 'Octobre' },
    { value: '11', name: 'Novembre' },
    { value: '12', name: 'Décembre' }
  ]
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear + i) // Men el 3am el 7ali l 5 snin l9odem

  // Fonction: Add Task Jdida
  const handleAddTask = (e) => {
    e.preventDefault()
    if (taskInput.trim() === '') return

    // Ken el utilisateur khtar el date, nrakbouha (YYYY-MM-DD)
    let formattedDate = null
    if (selectedDay && selectedMonth && selectedYear) {
      const paddedDay = String(selectedDay).padStart(2, '0')
      formattedDate = `${selectedYear}-${selectedMonth}-${paddedDay}`
    }

    const newTaskObject = {
      id: Date.now(),
      text: taskInput,
      priority: priority,
      category: category,
      dueDate: formattedDate,
      completed: false
    }

    setTasks([...tasks, newTaskObject])
    setTaskInput('')
    setSelectedDay('')
    setSelectedMonth('')
    setSelectedYear('')
  }

  // Toggle Complete
  const toggleTaskComplete = (taskId) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    )
  }

  // Delete Task
  const deleteTask = (taskId) => {
    setTasks(tasks.filter((task) => task.id !== taskId))
  }

  // Clear Completed
  const clearCompleted = () => {
    setTasks(tasks.filter((task) => !task.completed))
  }

  // Edit Task
  const startEditing = (task) => {
    setEditingId(task.id)
    setEditingText(task.text)
  }

  const saveEdit = (taskId) => {
    if (editingText.trim() === '') return
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, text: editingText } : task
      )
    )
    setEditingId(null)
  }

  // Export Data (Download JSON File)
  const exportTasks = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", "my_tasks_backup.json")
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Check Overdue Date
  const isOverdue = (dateString, isCompleted) => {
    if (!dateString || isCompleted) return false
    const today = new Date().toISOString().split('T')[0]
    return dateString < today
  }

  // Stats Calculations
  const completedCount = tasks.filter((t) => t.completed).length
  const totalTasks = tasks.length
  const highPriorityCount = tasks.filter((t) => t.priority === 'High' && !t.completed).length
  const progressPercentage = totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100)

  // Filtering Logic
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      filter === 'all'
        ? true
        : filter === 'active'
        ? !task.completed
        : task.completed

    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesFilter && matchesSearch
  })

  // Badge Colors & Emojis (now returns a CSS class name instead of inline colors)
  const getPriorityClass = (p) => {
    if (p === 'High') return 'high'
    if (p === 'Medium') return 'medium'
    return 'low'
  }

  const getCategoryEmoji = (cat) => {
    if (cat === 'Work') return '💼'
    if (cat === 'Study') return '📚'
    if (cat === 'Shopping') return '🛒'
    return '🏠'
  }

  return (
    <div className="page" data-theme={darkMode ? 'dark' : 'light'}>
      <style>{`
/* ==========================================================================
   Task Manager — Premium UI
   Design tokens live in :root / [data-theme]. Everything else consumes them,
   so retheming or tweaking the palette only ever means editing this block.
   ========================================================================== */

@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');

:root {
  /* Brand */
  --accent-1: #6D5EF5;      /* violet */
  --accent-2: #4F8CFF;      /* blue */
  --accent-gradient: linear-gradient(135deg, var(--accent-1), var(--accent-2));

  /* Status */
  --success: #22C55E;
  --success-bg: #DCFCE7;
  --success-text: #15803D;
  --danger: #EF4444;
  --danger-bg: #FEE2E2;
  --danger-text: #B91C1C;
  --warning: #F59E0B;
  --warning-bg: #FEF3C7;
  --warning-text: #B45309;

  /* Layout */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --font-display: 'Sora', 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
}

[data-theme='light'] {
  --bg: #EEF0F9;
  --bg-glow-1: rgba(109, 94, 245, 0.16);
  --bg-glow-2: rgba(79, 140, 255, 0.14);
  --card-bg: rgba(255, 255, 255, 0.85);
  --card-border: rgba(255, 255, 255, 0.6);
  --surface: #F6F6FB;
  --surface-strong: #ECEBFA;
  --text: #1B1E2B;
  --text-soft: #6B7086;
  --border: #E7E7F2;
  --shadow-card: 0 20px 50px -20px rgba(76, 63, 168, 0.28), 0 2px 8px rgba(20, 20, 43, 0.04);
  --shadow-soft: 0 2px 10px rgba(30, 30, 60, 0.06);
  --scrollbar: rgba(109, 94, 245, 0.25);
}

[data-theme='dark'] {
  --bg: #0B0E17;
  --bg-glow-1: rgba(109, 94, 245, 0.22);
  --bg-glow-2: rgba(79, 140, 255, 0.16);
  --card-bg: rgba(22, 25, 38, 0.78);
  --card-border: rgba(255, 255, 255, 0.08);
  --surface: #171B29;
  --surface-strong: #1E2333;
  --text: #F1F2F9;
  --text-soft: #8B92AA;
  --border: #262B3D;
  --shadow-card: 0 25px 60px -20px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.25);
  --shadow-soft: 0 2px 10px rgba(0, 0, 0, 0.25);
  --scrollbar: rgba(109, 94, 245, 0.35);
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: var(--font-body);
}

/* ---------- Page shell ---------- */

.page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 56px 20px;
  background: var(--bg);
  background-image:
    radial-gradient(600px circle at 12% 8%, var(--bg-glow-1), transparent 60%),
    radial-gradient(500px circle at 88% 92%, var(--bg-glow-2), transparent 60%);
  color: var(--text);
  transition: background-color 0.4s var(--ease), color 0.4s var(--ease);
}

/* ---------- Card ---------- */

.card {
  position: relative;
  width: 100%;
  max-width: 520px;
  padding: 32px 30px 28px;
  border-radius: var(--radius-lg);
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  animation: card-in 0.5s var(--ease);
  transition: background-color 0.4s var(--ease), box-shadow 0.4s var(--ease), border-color 0.4s var(--ease);
}

@keyframes card-in {
  from { opacity: 0; transform: translateY(10px) scale(0.99); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* ---------- Header ---------- */

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.header h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.01em;
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.header-actions {
  display: flex;
  gap: 6px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  transition: transform 0.2s var(--ease), background-color 0.2s var(--ease), border-color 0.2s var(--ease);
}

.icon-btn:hover {
  transform: translateY(-2px);
  border-color: var(--accent-1);
  background: var(--surface-strong);
}

.icon-btn:active { transform: translateY(0); }

/* ---------- Stats ---------- */

.stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.badge {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  background: var(--surface);
  color: var(--text-soft);
  border: 1px solid var(--border);
}

.badge.badge-success { background: var(--success-bg); color: var(--success-text); border-color: transparent; }
.badge.badge-danger  { background: var(--danger-bg); color: var(--danger-text); border-color: transparent; }

/* ---------- Progress ---------- */

.progress-wrap { margin-bottom: 24px; }

.progress-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-soft);
  margin-bottom: 7px;
}

.progress-track {
  height: 8px;
  border-radius: 999px;
  background: var(--surface-strong);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--accent-gradient);
  background-size: 200% 100%;
  animation: shimmer 2.4s linear infinite;
  transition: width 0.4s var(--ease);
}

@keyframes shimmer {
  0%   { background-position: 0% 0; }
  100% { background-position: 200% 0; }
}

/* ---------- Forms ---------- */

.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 22px;
}

.field {
  width: 100%;
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  font-family: var(--font-body);
  outline: none;
  transition: border-color 0.2s var(--ease), box-shadow 0.2s var(--ease), background-color 0.2s var(--ease);
}

.field::placeholder { color: var(--text-soft); }

.field:hover { border-color: color-mix(in srgb, var(--accent-1) 35%, var(--border)); }

.field:focus {
  border-color: var(--accent-1);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-1) 18%, transparent);
}

select.field {
  cursor: pointer;
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, var(--text-soft) 50%), linear-gradient(135deg, var(--text-soft) 50%, transparent 50%);
  background-position: calc(100% - 16px) center, calc(100% - 11px) center;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 30px;
}

.row { display: flex; gap: 8px; }

.date-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.date-label {
  font-size: 11.5px;
  color: var(--text-soft);
  white-space: nowrap;
  font-weight: 500;
}

.field-sm { padding: 9px 12px; font-size: 12.5px; }

.btn-primary {
  margin-top: 4px;
  padding: 12px;
  border: none;
  border-radius: var(--radius-sm);
  background: var(--accent-gradient);
  color: #fff;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 14.5px;
  cursor: pointer;
  box-shadow: 0 10px 24px -8px color-mix(in srgb, var(--accent-1) 65%, transparent);
  transition: transform 0.2s var(--ease), box-shadow 0.2s var(--ease), filter 0.2s var(--ease);
}

.btn-primary:hover { transform: translateY(-1px); filter: brightness(1.06); }
.btn-primary:active { transform: translateY(0); }

/* ---------- Search ---------- */

.search-wrap { margin-bottom: 16px; }

/* ---------- Filters ---------- */

.filters {
  display: flex;
  gap: 4px;
  padding: 4px;
  margin-bottom: 18px;
  background: var(--surface-strong);
  border-radius: 11px;
}

.filter-btn {
  flex: 1;
  padding: 8px 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-soft);
  font-size: 13px;
  font-weight: 500;
  text-transform: capitalize;
  cursor: pointer;
  transition: background-color 0.2s var(--ease), color 0.2s var(--ease), box-shadow 0.2s var(--ease);
}

.filter-btn.active {
  background: var(--card-bg);
  color: var(--accent-1);
  font-weight: 700;
  box-shadow: var(--shadow-soft);
}

.filter-btn:not(.active):hover { color: var(--text); }

/* ---------- Task list ---------- */

.task-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 340px;
  overflow-y: auto;
}

.task-list::-webkit-scrollbar { width: 6px; }
.task-list::-webkit-scrollbar-thumb { background: var(--scrollbar); border-radius: 999px; }
.task-list::-webkit-scrollbar-track { background: transparent; }

.empty-state {
  text-align: center;
  color: var(--text-soft);
  font-size: 14px;
  padding: 36px 0 8px;
}

.task-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 13px 4px;
  border-bottom: 1px solid var(--border);
  animation: item-in 0.35s var(--ease);
}

.task-item:last-child { border-bottom: none; }

@keyframes item-in {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.task-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.task-main {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
  font-size: 14px;
  color: var(--text);
}

.task-main.completed { color: var(--text-soft); }

.task-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-main.completed .task-text { text-decoration: line-through; }

.check-dot {
  width: 18px;
  height: 18px;
  min-width: 18px;
  border-radius: 50%;
  border: 2px solid var(--border);
  display: grid;
  place-items: center;
  font-size: 11px;
  transition: border-color 0.2s var(--ease), background-color 0.2s var(--ease), transform 0.15s var(--ease);
}

.check-dot.done {
  background: var(--accent-gradient);
  border-color: transparent;
  color: #fff;
  transform: scale(1.05);
}

.task-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.priority-pill {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 3px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.priority-pill.high   { background: var(--danger-bg); color: var(--danger-text); }
.priority-pill.medium { background: var(--warning-bg); color: var(--warning-text); }
.priority-pill.low    { background: var(--success-bg); color: var(--success-text); }

.icon-action {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  padding: 3px;
  border-radius: 6px;
  opacity: 0.75;
  transition: opacity 0.2s var(--ease), background-color 0.2s var(--ease);
}

.icon-action:hover { opacity: 1; background: var(--surface); }

.delete-btn {
  cursor: pointer;
  background: var(--danger-bg);
  color: var(--danger-text);
  border: 1px solid transparent;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
  transition: filter 0.2s var(--ease), transform 0.15s var(--ease);
}

.delete-btn:hover { filter: brightness(0.96); transform: translateY(-1px); }

.due-date {
  font-size: 11px;
  margin-left: 27px;
  color: var(--text-soft);
}

.due-date.overdue { color: var(--danger); font-weight: 600; }

.edit-row {
  display: flex;
  gap: 7px;
  flex: 1;
}

.save-btn {
  background: var(--success);
  color: #fff;
  border: none;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 600;
  transition: filter 0.2s var(--ease);
}

.save-btn:hover { filter: brightness(1.05); }

/* ---------- Footer ---------- */

.footer-row {
  margin-top: 16px;
  text-align: right;
}

.clear-btn {
  background: none;
  border: none;
  color: var(--text-soft);
  font-size: 12px;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color 0.2s var(--ease);
}

.clear-btn:hover { color: var(--danger); }

/* ---------- Responsive ---------- */

@media (max-width: 480px) {
  .page { padding: 28px 12px; align-items: stretch; }
  .card { padding: 24px 18px 20px; border-radius: var(--radius-md); }
  .header h1 { font-size: 19px; }
  .date-row { flex-wrap: wrap; }
  .task-actions { gap: 4px; }
}

/* ---------- Reduced motion ---------- */

@media (prefers-reduced-motion: reduce) {
  .card, .task-item, .progress-fill, .icon-btn, .btn-primary, .check-dot, .delete-btn {
    animation: none !important;
    transition: none !important;
  }
}

`}</style>
      <div className="card">

        {/* Header */}
        <div className="header">
          <h1>Task Manager</h1>

          <div className="header-actions">
            <button onClick={exportTasks} title="Export Backup" className="icon-btn">
              📥
            </button>

            <button onClick={() => setDarkMode(!darkMode)} className="icon-btn" title="Toggle theme">
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="stats">
          <span className="badge">Total: {totalTasks}</span>
          <span className="badge badge-success">Done: {completedCount}</span>
          {highPriorityCount > 0 && (
            <span className="badge badge-danger">🔴 High: {highPriorityCount}</span>
          )}
        </div>

        {/* Progress Bar */}
        {totalTasks > 0 && (
          <div className="progress-wrap">
            <div className="progress-labels">
              <span>Progress</span>
              <span>{progressPercentage}% Completed</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPercentage}%` }} />
            </div>
          </div>
        )}

        {/* Form Add Task */}
        <form onSubmit={handleAddTask} className="form">
          <input
            type="text"
            placeholder="Add new task..."
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            className="field"
          />

          <div className="row">
            {/* Category Select */}
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field field-sm"
              style={{ flex: 1 }}
            >
              <option value="Personal">🏠 Personal</option>
              <option value="Work">💼 Work</option>
              <option value="Study">📚 Study</option>
              <option value="Shopping">🛒 Shopping</option>
            </select>

            {/* Priority Select */}
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="field field-sm"
              style={{ flex: 1 }}
            >
              <option value="Low">🟢 Low</option>
              <option value="Medium">🟡 Medium</option>
              <option value="High">🔴 High</option>
            </select>
          </div>

          {/* Custom Date Pickers (Jours, Mois, Années) */}
          <div className="date-row">
            <span className="date-label">📅 Due:</span>

            {/* Jours */}
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="field field-sm"
              style={{ flex: 1 }}
            >
              <option value="">Jour</option>
              {days.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Mois */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="field field-sm"
              style={{ flex: 1.5 }}
            >
              <option value="">Mois</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>

            {/* Années */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="field field-sm"
              style={{ flex: 1.2 }}
            >
              <option value="">Année</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Add Task
          </button>
        </form>

        {/* Search Input */}
        <div className="search-wrap">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="field"
          />
        </div>

        {/* Filter Buttons */}
        <div className="filters">
          {['all', 'active', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Task List */}
        <ul className="task-list">
          {filteredTasks.length === 0 ? (
            <p className="empty-state">Ma fmma 7atta task 📝</p>
          ) : (
            filteredTasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.completed)

              return (
                <li key={task.id} className="task-item">
                  <div className="task-row">
                    {editingId === task.id ? (
                      <div className="edit-row">
                        <input
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="field field-sm"
                          style={{ flex: 1 }}
                        />
                        <button onClick={() => saveEdit(task.id)} className="save-btn">
                          Save
                        </button>
                      </div>
                    ) : (
                      <>
                        <span
                          onClick={() => toggleTaskComplete(task.id)}
                          className={`task-main ${task.completed ? 'completed' : ''}`}
                        >
                          <span className={`check-dot ${task.completed ? 'done' : ''}`}>
                            {task.completed ? '✓' : ''}
                          </span>
                          <span>{getCategoryEmoji(task.category)}</span>
                          <span className="task-text">{task.text}</span>
                        </span>

                        <div className="task-actions">
                          <span className={`priority-pill ${getPriorityClass(task.priority)}`}>
                            {task.priority}
                          </span>

                          <button onClick={() => startEditing(task)} className="icon-action" title="Edit">
                            ✏️
                          </button>

                          <button onClick={() => deleteTask(task.id)} className="delete-btn">
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Due Date Display */}
                  {task.dueDate && (
                    <div className={`due-date ${overdue ? 'overdue' : ''}`}>
                      📅 {task.dueDate} {overdue && '⚠️ (Overdue!)'}
                    </div>
                  )}
                </li>
              )
            })
          )}
        </ul>

        {/* Clear Completed */}
        {completedCount > 0 && (
          <div className="footer-row">
            <button onClick={clearCompleted} className="clear-btn">
              Clear completed ({completedCount})
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default App