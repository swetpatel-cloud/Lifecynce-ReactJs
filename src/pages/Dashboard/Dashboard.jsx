import { useState, useEffect } from 'react';
import { FiCheck, FiX, FiAlertTriangle } from 'react-icons/fi';
import { PieChart, Pie, ResponsiveContainer, Legend, Cell } from 'recharts';
import { useApp } from '../../context/AppContext';
import './Dashboard.css';

const Dashboard = () => {
  const { expenses, reminders, tasks, settings } = useApp();
  const [showAlert, setShowAlert] = useState(true);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    setCurrentDate(today.toLocaleDateString('en-GB', options));
  }, []);

  // Calculate current month's expenses
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear && exp.type === 'expense';
  });

  const totalExpenses = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome = settings.monthlyIncome;
  const monthlyBudget = settings.monthlyBudget;
  const safeToSpend = Math.max(0, monthlyBudget - totalExpenses);
  const currentBalance = totalIncome - totalExpenses;

  // Calculate predicted total for month
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysElapsed = today.getDate();
  const predictedTotal = Math.round((totalExpenses / daysElapsed) * daysInMonth);

  // Expense breakdown by category
  const categoryData = {};
  const categoryColors = {
    Food: '#ef5350',
    Bills: '#ffa726',
    Shopping: '#ab47bc',
    Travel: '#42a5f5',
    Entertainment: '#26c6da',
    Health: '#66bb6a'
  };

  monthExpenses.forEach(exp => {
    if (exp.type === 'expense') {
      categoryData[exp.category] = (categoryData[exp.category] || 0) + exp.amount;
    }
  });

  const pieData = Object.entries(categoryData).map(([category, amount]) => ({
    name: category,
    value: amount
  }));

  // Category predictions
  const categoryPredictions = Object.entries(settings.categoryBudgets).map(([category, budget]) => {
    const spent = categoryData[category] || 0;
    const percentage = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    return { category, spent, budget, percentage };
  });

  // Budget health score
  const budgetScore = Math.max(0, Math.min(100, Math.round(((monthlyBudget - totalExpenses) / monthlyBudget) * 100)));
  let scoreStatus = 'Fair';
  let scoreColor = 'var(--warning)';
  if (budgetScore > 60) {
    scoreStatus = 'Good';
    scoreColor = 'var(--success)';
  } else if (budgetScore < 30) {
    scoreStatus = 'Critical';
    scoreColor = 'var(--danger)';
  }

  // Upcoming bills
  const pendingReminders = reminders.filter(r => !r.completed).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);

  // Today's tasks
  const todayString = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.date === todayString);

  // Safe to spend check
  const isSafe = totalExpenses <= monthlyBudget;

  const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

  return (
    <div className="dashboard-content">
      {showAlert && pendingReminders.length > 0 && (
        <div className="alert-banner">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><FiAlertTriangle size={18} /> Bill Alert: {pendingReminders[0].title}</span>
          <button className="close-btn" onClick={() => setShowAlert(false)}>×</button>
        </div>
      )}

      {/* Weather Card */}
      <div className="weather-card">
        <div className="weather-left">
          <div className="weather-temp">41°C</div>
          <div className="weather-desc">Partly cloudy</div>
          <div className="weather-location">Ahmedabad, Gujarat</div>
        </div>
        <div className="weather-emoji"></div>
      </div>

      {/* Budget Status Banner */}
      <div className={`budget-banner ${isSafe ? '' : 'danger'}`}>
        <div className="budget-icon">{isSafe ? <FiCheck size={24} color="var(--success)" /> : <FiX size={24} color="var(--danger)" />}</div>
        <div className="budget-content">
          <div className="budget-title">{isSafe ? 'Safe Budget Status' : 'Over Budget Warning'}</div>
          <div className="budget-subtitle">
            Your spending is {isSafe ? 'well within limits' : 'exceeding limits'}. Predicted total is {formatCurrency(predictedTotal)}.
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">CURRENT EXPENSES</div>
          <div className="stat-value" style={{ color: 'var(--expense-color)' }}>
            {formatCurrency(totalExpenses)}
          </div>
          <div className="stat-sub">Spent so far</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">PREDICTED TOTAL</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {formatCurrency(predictedTotal)}
          </div>
          <div className="stat-sub">End of month est.</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">SAFE TO SPEND</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {formatCurrency(safeToSpend)}
          </div>
          <div className="stat-sub">Available for month</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CURRENT BALANCE</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {formatCurrency(currentBalance)}
          </div>
          <div className="stat-sub">Actual liquid cash</div>
        </div>
      </div>

      {/* Expense Breakdown & Category Predictions */}
      <div className="two-col">
        <div className="card">
          <div className="section-label">EXPENSE BREAKDOWN</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={categoryColors[entry.name] || '#888'} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>
              No expenses this month
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-label">CATEGORY PREDICTIONS</div>
          <div className="category-predictions">
            {categoryPredictions.map(cat => (
              <div key={cat.category} className="prediction-row">
                <div className="prediction-label">{cat.category}</div>
                <div className="prediction-percentage">{cat.percentage}%</div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${cat.percentage > 100 ? 'danger' : cat.percentage > 80 ? 'warning' : ''}`}
                    style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Tasks & Upcoming Bills */}
      <div className="two-col">
        <div className="card">
          <div className="section-label">TODAY'S TASKS</div>
          {todayTasks.length > 0 ? (
            <div className="task-list">
              {todayTasks.map(task => (
                <div key={task.id} className={`task-row ${task.completed ? 'completed' : ''}`}>
                  <div className={`task-checkbox ${task.completed ? 'checked' : ''}`}>
                    {task.completed ? '✓' : ''}
                  </div>
                  <span className="task-time">{task.time}</span>
                  <span className="task-text">{task.title}</span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              No tasks for today
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-label">UPCOMING BILLS & REMINDERS</div>
          {pendingReminders.length > 0 ? (
            <div className="task-list">
              {pendingReminders.map(reminder => (
                <div key={reminder.id} className="reminder-row">
                  <div className={`reminder-checkbox ${reminder.completed ? 'checked' : ''}`}>
                    {reminder.completed ? '✓' : ''}
                  </div>
                  <div className="reminder-content">
                    <div className="reminder-title">
                      {reminder.title}
                      {reminder.type === 'expense' && (
                        <span className="reminder-amount">{formatCurrency(reminder.amount)}</span>
                      )}
                    </div>
                    <div className="reminder-meta">
                      {reminder.date} · {reminder.time} · 🔄 {reminder.repeat}
                    </div>
                  </div>
                  <span className="badge badge-pending">Pending</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              No pending reminders
            </div>
          )}
        </div>
      </div>

      {/* Smart Financial Insights & Quick Prediction */}
      <div className="two-col">
        <div className="card">
          <div className="section-label">SMART FINANCIAL INSIGHTS</div>
          <div className="insights-list">
            <div className="insight-row">💰 You have {formatCurrency(safeToSpend)} safe to spend this month.</div>
            <div className="insight-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiAlertTriangle size={18} /> You have {pendingReminders.length} upcoming bills totaling {formatCurrency(pendingReminders.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0))}.
            </div>
            {totalIncome > totalExpenses * 2 && (
              <div className="insight-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiCheck size={18} color="var(--success)" /> Great! Your income is significantly higher than your current spending.
              </div>
            )}
            {totalExpenses > monthlyBudget * 0.8 && (
              <div className="insight-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiAlertTriangle size={18} /> You are approaching your monthly budget limit.
              </div>
            )}
          </div>
        </div>

        <div className="quick-prediction">
          <div>
            <div className="prediction-label-main">QUICK PREDICTION</div>
            <div className="prediction-subtitle">Based on current habits and pending bills:</div>
          </div>
          <div>
            <div className="prediction-expected-label">EXPECTED END-OF-MONTH</div>
            <div className="prediction-amount">{formatCurrency(predictedTotal)}</div>
          </div>
          <div className="budget-status-box">
            <div className="budget-status-label">BUDGET STATUS</div>
            <div className="budget-status-text" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>{isSafe ? <><FiCheck size={18} color="var(--success)" /> Within Budget</> : <><FiX size={18} color="var(--danger)" /> Over Budget</>}</div>
          </div>
        </div>
      </div>

      {/* Budget Health Score */}
      <div className="card">
        <div className="section-label">BUDGET HEALTH SCORE</div>
        <div className="budget-health-score">
          <div className="score-circle">
            <div className="score-ring" style={{ color: scoreColor }}>
              <div className="score-center">
                <div className="score-number">{budgetScore}%</div>
                <div className="score-label">{scoreStatus}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
