import { useState } from 'react';
import { FiSettings, FiCheck } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import './Settings.css';

const Settings = () => {
  const { settings, updateSettings } = useApp();
  const [showToast, setShowToast] = useState(false);
  const [formData, setFormData] = useState(settings);

  const handleSave = () => {
    updateSettings(formData);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const handleCategoryBudgetChange = (category, value) => {
    setFormData({
      ...formData,
      categoryBudgets: {
        ...formData.categoryBudgets,
        [category]: parseFloat(value) || 0
      }
    });
  };

  return (
    <div className="settings-content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiSettings size={28} /> Settings</h1>
      </div>

      <div className="settings-wrapper">
        {/* Budget Settings */}
        <div className="settings-card">
          <div className="settings-label">BUDGET SETTINGS</div>

          <div className="form-group">
            <label>MONTHLY BUDGET (₹)</label>
            <input
              type="number"
              className="form-input"
              value={formData.monthlyBudget}
              onChange={(e) => setFormData({ ...formData, monthlyBudget: parseFloat(e.target.value) })}
            />
          </div>

          <div className="settings-label" style={{ marginTop: '20px' }}>CATEGORY BUDGETS (₹)</div>
          <div className="category-budgets-grid">
            {['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Health'].map(category => (
              <div key={category} className="form-group">
                <label>{category}</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.categoryBudgets[category] || 0}
                  onChange={(e) => handleCategoryBudgetChange(category, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* App Preferences */}
        <div className="settings-card">
          <div className="settings-label">APP PREFERENCES</div>

          <div className="form-group">
            <label>APP NAME / USERNAME</label>
            <input
              type="text"
              className="form-input"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>MONTHLY INCOME (₹)</label>
            <input
              type="number"
              className="form-input"
              value={formData.monthlyIncome}
              onChange={(e) => setFormData({ ...formData, monthlyIncome: parseFloat(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label>CURRENCY</label>
            <select
              className="form-select"
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            >
              <option value="INR">₹ Indian Rupee</option>
              <option value="USD">$ US Dollar</option>
              <option value="EUR">€ Euro</option>
            </select>
          </div>

          <div className="form-group">
            <label>THEME</label>
            <select
              className="form-select"
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>

          <button className="settings-save-btn" onClick={handleSave}>
            Save Preferences
          </button>
        </div>
      </div>

      {showToast && (
        <div className="toast">
          <FiCheck size={18} style={{ marginRight: '8px' }} /> Settings saved!
        </div>
      )}
    </div>
  );
};

export default Settings;
