import { useState } from 'react';
import { FiCreditCard, FiTrash2 } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal/Modal';
import './Expenses.css';

const Expenses = () => {
  const { expenses, addExpense, deleteExpense, settings } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    description: '',
    amount: 0,
    category: 'Food',
    type: 'expense',
    date: new Date().toISOString().split('T')[0]
  });

  const categoryColors = {
    Food: '#ef5350',
    Bills: '#ffa726',
    Shopping: '#ab47bc',
    Travel: '#42a5f5',
    Entertainment: '#26c6da',
    Health: '#66bb6a'
  };

  const handleAddClick = () => {
    setFormData({
      description: '',
      amount: 0,
      category: 'Food',
      type: 'expense',
      date: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (formData.description.trim() && formData.amount > 0) {
      addExpense(formData);
      setIsModalOpen(false);
    }
  };

  // Calculate stats
  const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const netSavings = (settings.monthlyIncome || totalIncome) - totalExpenses;

  // Filter expenses
  let filteredExpenses = expenses;
  if (filterCategory !== 'All') {
    filteredExpenses = expenses.filter(e => e.category === filterCategory);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredExpenses = filteredExpenses.filter(e =>
      e.description.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.type.toLowerCase().includes(q) ||
      e.date.includes(q) ||
      e.amount.toString().includes(q)
    );
  }

  // Sort by date descending
  filteredExpenses = filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

  const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="expenses-content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiCreditCard size={28} /> Expenses</h1>
      </div>

      {/* Stats Row */}
      <div className="expenses-stats">
        <div className="expense-stat-card">
          <div className="expense-stat-label">TOTAL INCOME</div>
          <div className="expense-stat-value" style={{ color: 'var(--text-primary)' }}>
            {formatCurrency(settings.monthlyIncome || totalIncome)}
          </div>
        </div>
        <div className="expense-stat-card">
          <div className="expense-stat-label">TOTAL EXPENSES</div>
          <div className="expense-stat-value" style={{ color: 'var(--expense-color)' }}>
            {formatCurrency(totalExpenses)}
          </div>
        </div>
        <div className="expense-stat-card">
          <div className="expense-stat-label">NET SAVINGS</div>
          <div className="expense-stat-value" style={{ color: 'var(--accent)' }}>
            {formatCurrency(netSavings)}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="expenses-filter-bar">
        <input
          type="text"
          className="form-input expenses-search"
          placeholder="Search expenses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          className="expenses-filter"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option>All</option>
          <option>Food</option>
          <option>Shopping</option>
          <option>Bills</option>
          <option>Travel</option>
          <option>Entertainment</option>
          <option>Health</option>
        </select>
        <button className="btn-add" onClick={handleAddClick}>+ Add Entry</button>
      </div>

      {/* Table */}
      {filteredExpenses.length > 0 ? (
        <div className="expenses-table-wrapper">
          <table className="expenses-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>DESCRIPTION</th>
                <th>CATEGORY</th>
                <th>TYPE</th>
                <th style={{ textAlign: 'right' }}>AMOUNT</th>
                <th style={{ textAlign: 'center' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map(expense => (
                <tr key={expense.id}>
                  <td className="expense-date">{formatDate(expense.date)}</td>
                  <td style={{ fontWeight: 500 }}>{expense.description}</td>
                  <td>
                    <div className="expense-category">
                      <div className="category-dot" style={{ backgroundColor: categoryColors[expense.category] || '#888' }} />
                      {expense.category}
                    </div>
                  </td>
                  <td>
                    <span className="expense-type">{expense.type}</span>
                  </td>
                  <td className="expense-amount" style={{ color: expense.type === 'income' ? 'var(--accent)' : 'var(--expense-color)' }}>
                    {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
                  </td>
                  <td className="expense-delete">
                    <button className="icon-btn delete" onClick={() => {
                      if (window.confirm('Delete this entry?')) {
                        deleteExpense(expense.id);
                      }
                    }}><FiTrash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">No expenses found</div>
      )}

      <Modal isOpen={isModalOpen} title="Add Expense Entry" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="form-group">
            <label>DESCRIPTION</label>
            <input
              type="text"
              className="form-input"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What did you spend on?"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>AMOUNT</label>
            <input
              type="number"
              className="form-input"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
              placeholder="0"
            />
          </div>

          <div className="form-group">
            <label>CATEGORY</label>
            <select
              className="form-select"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="Food">Food</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
              <option value="Travel">Travel</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Health">Health</option>
            </select>
          </div>

          <div className="form-group">
            <label>TYPE</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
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

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Save Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Expenses;
