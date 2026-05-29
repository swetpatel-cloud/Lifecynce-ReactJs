import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FiMenu, FiSun, FiMoon } from 'react-icons/fi';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard/Dashboard';
import Calendar from './pages/Calendar/Calendar';
import Tasks from './pages/Tasks/Tasks';
import Reminders from './pages/Reminders/Reminders';
import Notes from './pages/Notes/Notes';
import Expenses from './pages/Expenses/Expenses';
import Analytics from './pages/Analytics/Analytics';
import Settings from './pages/Settings/Settings';
import './App.css';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { settings, toggleTheme } = useApp();
  const isDark = settings?.theme === 'dark';

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div className="sidebar-overlay visible" onClick={() => setSidebarOpen(false)} />
      )}

      <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
        <FiMenu size={24} />
      </button>

     
      <div className="app-body">
        <div className="app-topbar">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
            {isDark ? ' Light' : ' Dark'}
          </button>
        </div>

        <div className="main-content">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/calendar"  element={<Calendar />} />
            <Route path="/tasks"     element={<Tasks />} />
            <Route path="/reminders" element={<Reminders />} />
            <Route path="/notes"     element={<Notes />} />
            <Route path="/expenses"  element={<Expenses />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings"  element={<Settings />} />
          </Routes>
        </div>

      </div>
    </div>
  );
}

// ── Wrapper — data અને routing provide કરે ──
function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}

export default App;







// import { useState, useEffect } from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { FiMenu, FiSun, FiMoon } from 'react-icons/fi';
// import { AppProvider } from './context/AppContext';
// import { useApp } from './context/useApp';
// import Sidebar from './components/Sidebar/Sidebar';
// import Dashboard from './pages/Dashboard/Dashboard';
// import Calendar from './pages/Calendar/Calendar';
// import Tasks from './pages/Tasks/Tasks';
// import Reminders from './pages/Reminders/Reminders';
// import Notes from './pages/Notes/Notes';
// import Expenses from './pages/Expenses/Expenses';
// import Analytics from './pages/Analytics/Analytics';
// import Settings from './pages/Settings/Settings';
// import './App.css';

// const ROUTES = [
//   { path: '/', element: Dashboard },
//   { path: '/calendar', element: Calendar },
//   { path: '/tasks', element: Tasks },
//   { path: '/reminders', element: Reminders },
//   { path: '/notes', element: Notes },
//   { path: '/expenses', element: Expenses },
//   { path: '/analytics', element: Analytics },
//   { path: '/settings', element: Settings },
// ];

// function AppContent() {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const { settings, toggleTheme } = useApp();
//   const isDark = settings?.theme === 'dark';

//   useEffect(() => {
//     const handleResize = () => window.innerWidth > 768 && setSidebarOpen(false);
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   return (
//     <div className="app-layout">
//       <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
//       {sidebarOpen && <div className="sidebar-overlay visible" onClick={() => setSidebarOpen(false)} />}

//       <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
//         <FiMenu size={24} />
//       </button>

//       <div className="app-body">
//         <div className="app-topbar">
//           <button className="theme-toggle-btn" onClick={toggleTheme}>
//             {isDark ? <FiSun size={18} /> : <FiMoon size={18} />} {isDark ? 'Light' : 'Dark'}
//           </button>
//         </div>

//         <div className="main-content">
//           <Routes>
//             {ROUTES.map(({ path, element: Element }) => (
//               <Route key={path} path={path} element={<Element />} />
//             ))}
//           </Routes>
//         </div>
//       </div>
//     </div>
//   );
// }

// function App() {
//   return (
//     <AppProvider>
//       <Router>
//         <AppContent />
//       </Router>
//     </AppProvider>
//   );
// }

// export default App;