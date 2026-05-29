import { useState } from 'react';
import { FiBell, FiTrash2 } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal/Modal';
import './Reminders.css';

const Reminders = () => {
  const { reminders, addReminder, deleteReminder, toggleReminder } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    repeat: 'none',
    type: 'general',
    amount: 0
  });

  const handleAddClick = () => {
    setFormData({
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      repeat: 'none',
      type: 'general',
      amount: 0
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (formData.title.trim()) {
      addReminder(formData);
      setIsModalOpen(false);
    }
  };

  const generalReminders = reminders.filter(r => r.type === 'general');
  const expenseReminders = reminders.filter(r => r.type === 'expense');
  const pendingCount = reminders.filter(r => !r.completed).length;

  return (
    <div className="reminders-content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiBell size={28} /> Reminders</h1>
      </div>

      <div className="reminders-header">
        <div className="reminders-count">{pendingCount} pending reminder(s)</div>
        <button className="btn-add" onClick={handleAddClick}>+ Add Reminder</button>
      </div>

      <div className="reminders-wrapper">
        {/* General Reminders */}
        <div className="reminders-column">
          <div className="section-label">GENERAL REMINDERS</div>
          <div className="reminders-list">
            {generalReminders.length > 0 ? (
              generalReminders.map(reminder => (
                <div key={reminder.id} className={`reminder-card ${reminder.completed ? 'completed' : ''}`}>
                  <div
                    className={`reminder-checkbox ${reminder.completed ? 'checked' : ''}`}
                    onClick={() => toggleReminder(reminder.id)}
                  >
                    {reminder.completed ? '✓' : ''}
                  </div>
                  <div className="reminder-card-content">
                    <div className="reminder-card-title">{reminder.title}</div>
                    <div className="reminder-card-meta">
                      {reminder.date} · {reminder.time} · 🔄 {reminder.repeat}
                    </div>
                  </div>
                  <div className="reminder-card-actions">
                    <span className="badge badge-pending">Pending</span>
                    <button className="icon-btn delete" onClick={() => deleteReminder(reminder.id)}>🗑️</button>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--text-secondary)', padding: '20px', textAlign: 'center' }}>
                No general reminders
              </div>
            )}
          </div>
        </div>

        {/* Expense Reminders */}
        <div className="reminders-column">
          <div className="section-label">EXPENSE REMINDERS</div>
          <div className="reminders-list">
            {expenseReminders.length > 0 ? (
              expenseReminders.map(reminder => (
                <div key={reminder.id} className={`reminder-card ${reminder.completed ? 'completed' : ''}`}>
                  <div
                    className={`reminder-checkbox ${reminder.completed ? 'checked' : ''}`}
                    onClick={() => toggleReminder(reminder.id)}
                  >
                    {reminder.completed ? '✓' : ''}
                  </div>
                  <div className="reminder-card-content">
                    <div className="reminder-card-title">
                      {reminder.title} <span style={{ color: 'var(--accent)' }}>({formatCurrency(reminder.amount)})</span>
                    </div>
                    <div className="reminder-card-meta">
                      {reminder.date} · {reminder.time} · 🔄 {reminder.repeat}
                    </div>
                  </div>
                  <div className="reminder-card-actions">
                    <span className="badge badge-pending">Pending</span>
                    <button className="icon-btn delete" onClick={() => deleteReminder(reminder.id)}><FiTrash2 size={18} /></button>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--text-secondary)', padding: '20px', textAlign: 'center' }}>
                No expense reminders
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} title="Add Reminder" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="form-group">
            <label>TITLE</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Reminder title"
              autoFocus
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
            <label>TIME</label>
            <input
              type="time"
              className="form-input"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>REPEAT</label>
            <select
              className="form-select"
              value={formData.repeat}
              onChange={(e) => setFormData({ ...formData, repeat: e.target.value })}
            >
              <option value="none">None</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="form-group">
            <label>TYPE</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="general">General</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {formData.type === 'expense' && (
            <div className="form-group">
              <label>AMOUNT (₹)</label>
              <input
                type="number"
                className="form-input"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                placeholder="0"
              />
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Save Reminder</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export default Reminders;
