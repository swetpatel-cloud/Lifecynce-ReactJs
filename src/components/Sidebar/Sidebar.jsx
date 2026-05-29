import { NavLink } from 'react-router-dom';
import { FiBarChart2, FiCalendar, FiCheckCircle, FiBell, FiFileText, FiCreditCard, FiTrendingUp, FiSettings, FiSun, FiMoon } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import './Sidebar.css';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [{ Icon: FiBarChart2, label: 'Dashboard', path: '/' }]
  },
  {
    label: 'PLANNER',
    items: [
      { Icon: FiCalendar, label: 'Calendar', path: '/calendar' },
      { Icon: FiCheckCircle, label: 'Tasks', path: '/tasks' },
      { Icon: FiBell, label: 'Reminders', path: '/reminders' },
      { Icon: FiFileText, label: 'Notes', path: '/notes' }
    ]
  },
  {
    label: 'FINANCE',
    items: [
      { Icon: FiCreditCard, label: 'Expenses', path: '/expenses' },
      { Icon: FiTrendingUp, label: 'Analytics', path: '/analytics' }
    ]
  },
  {
    label: 'SYSTEM',
    items: [{ Icon: FiSettings, label: 'Settings', path: '/settings' }]
  }
];

const Sidebar = ({ isOpen, onClose }) => {
  const { settings, toggleTheme } = useApp();
  const isDark = settings?.theme === 'dark';

  return (
    <nav className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div>
          <div className="sidebar-title">LifeSync</div>
          <div className="sidebar-subtitle">Planner + Finance</div>
        </div>
      </div>

      <div className="sidebar-content">
        {NAV_SECTIONS.map((section, idx) => (
          <div key={idx} className="nav-section">
            <div className="nav-section-label">{section.label}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <item.Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <span>swet-patel</span>
        <button type="button" className="sidebar-theme" onClick={toggleTheme}>
          {isDark ? <FiSun size={16} /> : <FiMoon size={16} />} {isDark ? 'Light' : 'Dark'}
        </button>
      </div>
    </nav>
  );
};

export default Sidebar;
