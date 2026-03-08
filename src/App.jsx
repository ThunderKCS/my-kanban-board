import React, { useState, useEffect } from 'react';
import './App.css';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' }
];

function TaskCard({ task, onDragStart, onDelete, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState(task.title);

  const handleSave = () => {
    onUpdate(task.id, tempTitle);
    setIsEditing(false);
  };

  return (
    <div 
      className={`task-card status-${task.status}`} 
      draggable 
      onDragStart={(e) => onDragStart(e, task.id)}
    >
      <div className="task-body-wrapper">
        <div className={`priority-box prio-bg-${task.priority.toLowerCase()}`} title={`${task.priority} Priority`}></div>
        <div className="task-content">
          <span className="prio-text-label">{task.priority}</span>
          {isEditing ? (
            <input 
              className="edit-input"
              value={tempTitle} 
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
            />
          ) : (
            <p>{task.title}</p>
          )}
        </div>
      </div>
      <div className="card-actions">
        <button onClick={() => setIsEditing(!isEditing)} className="btn-text-edit">
          {isEditing ? 'Save' : 'Edit'}
        </button>
        <button onClick={onDelete} className="btn-icon btn-del">×</button>
      </div>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('kanban-tasks');
    try { return saved ? JSON.parse(saved) : []; } catch (e) { return []; }
  });
  
  const [theme, setTheme] = useState(() => localStorage.getItem('kanban-theme') || 'light');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  useEffect(() => {
    localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('kanban-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask = { id: Date.now().toString(), title: newTaskTitle, status: 'todo', priority };
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
    setPriority('Medium');
  };

  const updateTaskTitle = (id, newTitle) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, title: newTitle } : t));
  };

  const clearBoard = () => {
    if (window.confirm("Delete all tasks?")) setTasks([]);
  };

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  const onDragStart = (e, id) => e.dataTransfer.setData("taskId", id);
  const onDragOver = (e) => e.preventDefault();
  const onDrop = (e, status) => {
    const id = e.dataTransfer.getData("taskId");
    setTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
  };

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="app-wrapper">
      <h1 className="main-title">Kanban Board</h1>

      <header className="main-header">
        <div className="top-controls">
          <input 
            type="text" 
            placeholder="Search tasks..." 
            className="search-bar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={clearBoard} className="btn-clear">🗑️ Clear All</button>
          <button onClick={toggleTheme} className="btn-theme">
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </header>

      <form className="task-form" onSubmit={handleAddTask}>
        <input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="New task title..." required />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      <main className="board-container">
        <div className="board-center-flex">
          {COLUMNS.map(col => (
            <div key={col.id} className="board-column" onDragOver={onDragOver} onDrop={(e) => onDrop(e, col.id)}>
              <div className="column-header">
                <h2>{col.title}</h2>
                <span className="count">{tasks.filter(t => t.status === col.id).length}</span>
              </div>
              <div className="task-list">
                {filteredTasks.filter(t => t.status === col.id).map(t => (
                  <TaskCard key={t.id} task={t} onDragStart={onDragStart} onDelete={() => setTasks(tasks.filter(x => x.id !== t.id))} onUpdate={updateTaskTitle} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}