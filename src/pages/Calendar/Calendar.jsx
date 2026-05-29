import { useState, useEffect } from 'react';
import { FiCalendar, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal/Modal';
import './Calendar.css';

const Calendar = () => {
  const { tasks, addTask, updateTask, deleteTask } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({ title: '', time: '09:00', date: selectedDate, type: 'task', priority: 'medium' });

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    setSelectedDate(newDate.toISOString().split('T')[0]);
  };

  const openAddModal = () => {
    setEditingTask(null);
    setFormData({ title: '', time: '09:00', date: selectedDate, type: 'task', priority: 'medium' });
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

  const selectedTasks = tasks.filter(t => t.date === selectedDate);

  const monthName = currentMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = [];

  // Previous month's days
  const prevMonthDays = getDaysInMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({ day: prevMonthDays - i, isCurrentMonth: false });
  }

  // Current month's days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, isCurrentMonth: true });
  }

  // Next month's days
  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    days.push({ day: i, isCurrentMonth: false });
  }

  return (
    <div className="calendar-content">
      <div style={{ paddingBottom: '8px' }}>
        <h1 style={{ marginBottom: '0', display: 'flex', alignItems: 'center', gap: '8px' }}><FiCalendar size={28} /> Calendar</h1>
      </div>

      <div className="calendar-wrapper">
        <div className="calendar-card">
          <div className="calendar-nav">
            <button onClick={handlePrevMonth}>‹</button>
            <div className="calendar-month">{monthName}</div>
            <button onClick={handleNextMonth}>›</button>
          </div>

          <div className="calendar-grid">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
              <div key={day} className="calendar-day-header">{day}</div>
            ))}

            {days.map((item, idx) => {
              const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(item.day).padStart(2, '0')}`;
              const hasEvent = tasks.some(t => t.date === dateStr);
              const isToday = dateStr === new Date().toISOString().split('T')[0];
              const isSelected = dateStr === selectedDate;

              return (
                <div
                  key={idx}
                  className={`calendar-date ${!item.isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${hasEvent ? 'has-event' : ''}`}
                  onClick={() => item.isCurrentMonth && handleDateClick(item.day)}
                >
                  {item.day}
                </div>
              );
            })}
          </div>
        </div>

        <div className="events-panel">
          <div className="events-title">EVENTS ON {new Date(selectedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()}</div>

          {selectedTasks.length > 0 ? (
            <div className="events-list">
              {selectedTasks.map(task => (
                <div key={task.id} className={`event-row ${task.completed ? 'completed' : ''}`}>
                  <div className="event-time">{task.time}</div>
                  <div className="event-text">{task.title}</div>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <div className="event-actions">
                    <button className="icon-btn" onClick={() => { setEditingTask(task); setFormData(task); setIsModalOpen(true); }}><FiEdit2 size={18} /></button>
                    <button className="icon-btn delete" onClick={() => deleteTask(task.id)}><FiTrash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No events for this date</div>
          )}

          <button className="add-event-btn" onClick={openAddModal}>+ Add Event for Selected Date</button>
        </div>
      </div>

      <Modal isOpen={isModalOpen} title={editingTask ? 'Edit Event' : 'Add Event'} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="form-group">
            <label>TITLE</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Event title"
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
            <button type="submit" className="btn-primary">Save Event</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Calendar;
