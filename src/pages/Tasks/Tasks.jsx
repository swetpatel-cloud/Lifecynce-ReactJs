import { useState } from 'react';
import { FiEdit2, FiTrash2, FiCheckCircle } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal/Modal';
import './Tasks.css';

const Tasks = () => {
    const { tasks, addTask, updateTask, deleteTask, toggleTask } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [filterType, setFilterType] = useState('All Tasks');
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        time: '09:00',
        date: new Date().toISOString().split('T')[0],
        type: 'task',
        priority: 'medium'
    });

    const handleAddClick = () => {
        setEditingTask(null);
        setFormData({
            title: '',
            time: '09:00',
            date: new Date().toISOString().split('T')[0],
            type: 'task',
            priority: 'medium'
        });
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (formData.title.trim()) {
            if (editingTask) {
                updateTask(editingTask.id, formData);
            } else {
                addTask(formData);
            }
            setIsModalOpen(false);
        }
    };

    const handleEdit = (task) => {
        setEditingTask(task);
        setFormData(task);
        setIsModalOpen(true);
    };

    // Filter tasks
    let filteredTasks = tasks;
    const today = new Date().toISOString().split('T')[0];

    if (filterType === 'Today') {
        filteredTasks = tasks.filter(t => t.date === today);
    } else if (filterType === 'High Priority') {
        filteredTasks = tasks.filter(t => t.priority === 'high');
    } else if (filterType === 'Completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if (filterType === 'Pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    }

    if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter(t =>
            t.title.toLowerCase().includes(q) ||
            t.type.toLowerCase().includes(q) ||
            t.date.includes(q)
        );
    }

    const completedCount = tasks.filter(t => t.completed).length;

    return (
        <div className="tasks-content">
            <div style={{ marginBottom: '20px' }}>
                <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiCheckCircle size={28} /> Tasks</h1>
            </div>

            <div className="tasks-subheader">
                <div className="tasks-count">{completedCount} of {tasks.length} tasks completed</div>
                <div className="tasks-actions">
                            <input
                        type="text"
                        className="form-input tasks-search"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <select
                        className="tasks-filter"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option>All Tasks</option>
                        <option>Today</option>
                        <option>High Priority</option>
                        <option>Completed</option>
                        <option>Pending</option>
                    </select>
                    <button className="btn-add" onClick={handleAddClick}>+ Add Task</button>
                </div>
            </div>

            <div className="tasks-list">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                        <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                            <div
                                className={`task-checkbox-large ${task.completed ? 'checked' : ''}`}
                                onClick={() => toggleTask(task.id)}
                            >
                                {task.completed ? '✓' : ''}
                            </div>
                            <div className="task-content">
                                <div className="task-title">{task.time} — {task.title}</div>
                                <div className="task-meta">{task.date} · {task.type}</div>
                            </div>
                            <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                            <div className="task-actions-right">
                                <button className="icon-btn" onClick={() => handleEdit(task)}><FiEdit2 size={18} /></button>
                                <button className="icon-btn delete" onClick={() => {
                                    if (window.confirm('Delete this task?')) {
                                        deleteTask(task.id);
                                    }
                                }}><FiTrash2 size={18} /></button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 20px' }}>
                        No tasks found
                    </div>
                )}
            </div>

            <Modal isOpen={isModalOpen} title={editingTask ? 'Edit Task' : 'Add Task'} onClose={() => setIsModalOpen(false)}>
                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <div className="form-group">
                        <label>TITLE</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Task title"
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label>TIME</label>
                        <input
                            type="time"
                            className="form-input"
                            value={formData.time}
                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>DATE</label>
                        <input
                            type="date"
                            className="form-input"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>TYPE</label>
                        <select
                            className="form-select"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="task">Task</option>
                            <option value="meeting">Meeting</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>PRIORITY</label>
                        <select
                            className="form-select"
                            value={formData.priority}
                            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                        </select>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn-primary">Save Task</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Tasks;
