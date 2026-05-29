import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { FiTrendingUp } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import './Analytics.css';

const Analytics = () => {
  const { expenses, settings } = useApp();

  // Get current and last 6 months
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Expense breakdown for this month
  const currentMonthExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear && exp.type === 'expense';
  });

  const categoryData = {};
  const categoryColors = {
    Food: '#ef5350',
    Bills: '#ffa726',
    Shopping: '#ab47bc',
    Travel: '#42a5f5',
    Entertainment: '#26c6da',
    Health: '#66bb6a'
  };

  currentMonthExpenses.forEach(exp => {
    categoryData[exp.category] = (categoryData[exp.category] || 0) + exp.amount;
  });

  const pieData = Object.entries(categoryData).map(([category, amount]) => ({
    name: category,
    value: amount
  }));

  // 6-month trend
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i, 1);
    months.push({
      month: date.toLocaleString('en-In', { month: 'short' }),
      date
    });
  }

  const trendData = months.map(m => {
    const monthIncome = settings.monthlyIncome;
    const monthExpense = expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() === m.date.getMonth() && expDate.getFullYear() === m.date.getFullYear() && exp.type === 'expense';
      })
      .reduce((sum, exp) => sum + exp.amount, 0); 

    return {
      month: m.month,
      Income: monthIncome,
      Expense: monthExpense
    };
  });

  // Budget vs actual
  const budgetVsActual = Object.entries(settings.categoryBudgets).map(([category, budget]) => {
    const actual = categoryData[category] || 0;
    return {
      category,
      budget,
      actual
    };
  });

  // Insights
  const totalExpenses = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const monthlyBudget = settings.monthlyBudget;
  const safeToSpend = Math.max(0, monthlyBudget - totalExpenses);

  const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

  return (
    <div className="analytics-content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiTrendingUp size={28} /> Analytics</h1>
      </div>

      {/* Row 1: Charts */}
      <div className="analytics-row">
        {/* Expense by Category */}
        <div className="analytics-card">
          <div className="analytics-label">EXPENSE BY CATEGORY (THIS MONTH)</div>
          <div className="chart-container">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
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
              <div style={{ color: 'var(--text-secondary)' }}>No expenses this month</div>
            )}
          </div>
        </div>

        {/* 6-Month Trend */}
        <div className="analytics-card">
          <div className="analytics-label">6-MONTH TREND</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend />
                <Bar dataKey="Income" fill="var(--success)" />
                <Bar dataKey="Expense" fill="var(--expense-color)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Budget vs Actual & Insights */}
      <div className="analytics-row">
        {/* Budget vs Actual */}
        <div className="analytics-card">
          <div className="analytics-label">BUDGET VS ACTUAL</div>
          <div className="budget-progress-list">
            {budgetVsActual.map(item => {
              const percentage = item.budget > 0 ? Math.round((item.actual / item.budget) * 100) : 0;
              let barColor = 'var(--accent)';
              if (percentage > 100) {
                barColor = 'var(--danger)';
              } else if (percentage > 80) {
                barColor = 'var(--warning)';
              }

              return (
                <div key={item.category} className="budget-progress-item">
                  <div className="budget-progress-label">{item.category}</div>
                  <div className="budget-progress-values">
                    {formatCurrency(item.actual)} / {formatCurrency(item.budget)}
                  </div>
                  <div className="budget-progress-bar-wrapper">
                    <div
                      className="budget-progress-bar"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                        backgroundColor: barColor
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart Insights */}
        <div className="analytics-card">
          <div className="analytics-label">SMART INSIGHTS</div>
          <div className="insights-grid">
            <div className="insight-item">💰 You have {formatCurrency(safeToSpend)} safe to spend this month.</div>
            <div className="insight-item">
              📅 Total spent this month: {formatCurrency(totalExpenses)} out of {formatCurrency(monthlyBudget)} budget.
            </div>
            {totalExpenses < monthlyBudget * 0.5 && (
              <div className="insight-item">✅ Great! You're well under budget. Keep up the good spending habits.</div>
            )}
            {totalExpenses > monthlyBudget * 0.8 && totalExpenses <= monthlyBudget && (
              <div className="insight-item">⚠️ You're approaching your monthly budget limit. Be careful with your spending.</div>
            )}
            {totalExpenses > monthlyBudget && (
              <div className="insight-item">❌ You've exceeded your monthly budget. Consider reviewing your expenses.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
