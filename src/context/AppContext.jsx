import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

const getTodayString = () => new Date().toISOString().split('T')[0];

const STORAGE_KEY = {
  tasks: 'lifesync_tasks',
  expenses: 'lifesync_expenses',
  reminders: 'lifesync_reminders',
  notes: 'lifesync_notes',
  settings: 'lifesync_settings'
};

const DEFAULT_DATA = {
  tasks: [
    { id: '1', title: 'Team Meeting', time: '09:00', date: getTodayString(), type: 'meeting', priority: 'high', completed: false },
    { id: '2', title: 'Gym', time: '11:00', date: getTodayString(), type: 'task', priority: 'low', completed: true },
    { id: '3', title: 'React Practice', time: '14:00', date: getTodayString(), type: 'task', priority: 'medium', completed: false },
  ],
  expenses: [
    { id: '1', date: '2026-05-08', description: 'Shopping', category: 'Shopping', type: 'expense', amount: 1800 },
    { id: '2', date: '2026-05-04', description: 'Electricity Bill', category: 'Bills', type: 'expense', amount: 850 },
    { id: '3', date: '2026-05-03', description: 'Groceries', category: 'Food', type: 'expense', amount: 1200 },
  ],
  reminders: [
    { id: '1', title: 'Drink Water', date: getTodayString(), time: '10:00', repeat: 'daily', type: 'general', amount: 0, completed: false },
    { id: '2', title: 'Electricity Bill Due', date: '2026-05-21', time: '09:00', repeat: 'monthly', type: 'expense', amount: 2000, completed: false },
    { id: '3', title: 'Netflix Payment', date: '2026-05-23', time: '10:00', repeat: 'monthly', type: 'expense', amount: 499, completed: false },
  ],
  notes: [
    { id: '1', title: 'Shopping List', content: 'Milk, Bread, Eggs, Veggies', color: '#f9f3a5', createdAt: getTodayString() }
  ],
  settings: {
    username: 'Swet patel',
    monthlyIncome: 30000,
    monthlyBudget: 20000,
    currency: 'INR',
    theme: 'dark',
    categoryBudgets: { Food: 3000, Travel: 2000, Shopping: 3000, Bills: 2000, Entertainment: 1500, Health: 2000 }
  }
};

const loadFromStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error(`Error loading "${key}":`, error);
    return null;
  }
};   //localstorage ma data remove karva mate use karsu apde

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving "${key}":`, error);
  }
};  //localstorage ma data save karva mate use karsu apde

export const AppProvider = ({ children }) => {
  const [appData, setAppData] = useState(() => ({
    tasks: loadFromStorage(STORAGE_KEY.tasks) || DEFAULT_DATA.tasks,
    expenses: loadFromStorage(STORAGE_KEY.expenses) || DEFAULT_DATA.expenses,
    reminders: loadFromStorage(STORAGE_KEY.reminders) || DEFAULT_DATA.reminders,
    notes: loadFromStorage(STORAGE_KEY.notes) || DEFAULT_DATA.notes,
    settings: loadFromStorage(STORAGE_KEY.settings) || DEFAULT_DATA.settings,
  })); //localstorage ma data load karva mate use karsu apde, agar localstorage ma data na hoy to default data load thase

  // Save to localStorage whenever appData changes
  useEffect(() => {
    saveToStorage(STORAGE_KEY.tasks, appData.tasks);
    saveToStorage(STORAGE_KEY.expenses, appData.expenses);
    saveToStorage(STORAGE_KEY.reminders, appData.reminders);
    saveToStorage(STORAGE_KEY.notes, appData.notes);
    saveToStorage(STORAGE_KEY.settings, appData.settings);
  }, [appData]);

  // Update theme
  useEffect(() => {
    if (appData.settings?.theme) {
      document.documentElement.dataset.theme = appData.settings.theme;
    }
  }, [appData.settings.theme]);

  // Generic add function
  const add = (type, item) => {
    setAppData(prev => ({
      ...prev,
      [type]: [...prev[type], { id: uuidv4(), ...item }]
    }));
  };

  // Generic update function
  const update = (type, id, data) => {
    setAppData(prev => ({
      ...prev,
      [type]: prev[type].map(item => item.id === id ? { ...item, ...data } : item)
    }));
  };

  // Generic delete function
  const delete_ = (type, id) => {
    setAppData(prev => ({
      ...prev,
      [type]: prev[type].filter(item => item.id !== id)
    }));
  }; //

  // Task operations
  const addTask = (taskObj) => add('tasks', { ...taskObj, completed: false });
  const updateTask = (id, data) => update('tasks', id, data);
  const deleteTask = (id) => delete_('tasks', id);
  const toggleTask = (id) => update('tasks', id, { completed: !appData.tasks.find(t => t.id === id)?.completed });

  // Expense operations
  const addExpense = (expObj) => add('expenses', expObj);
  const deleteExpense = (id) => delete_('expenses', id);

  // Reminder operations
  const addReminder = (remObj) => add('reminders', { ...remObj, completed: false });
  const deleteReminder = (id) => delete_('reminders', id);
  const toggleReminder = (id) => update('reminders', id, { completed: !appData.reminders.find(r => r.id === id)?.completed });

  // Note operations
  const addNote = (noteObj) => add('notes', { ...noteObj, createdAt: getTodayString() });
  const updateNote = (id, data) => update('notes', id, data);
  const deleteNote = (id) => delete_('notes', id);

  // Settings & Theme
  const updateSettings = (newSettings) => setAppData(prev => ({ ...prev, settings: { ...prev.settings, ...newSettings } }));
  const toggleTheme = () => updateSettings({ theme: appData.settings.theme === 'dark' ? 'light' : 'dark' });

  const value = {
    tasks: appData.tasks, addTask, updateTask, deleteTask, toggleTask,
    expenses: appData.expenses, addExpense, deleteExpense,
    reminders: appData.reminders, addReminder, deleteReminder, toggleReminder,
    notes: appData.notes, addNote, updateNote, deleteNote,
    settings: appData.settings, updateSettings, toggleTheme,
  }; // Context value, je andar apde data ane functions pass kariye che, jethi baki components ma access kari sakiye che

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};  // AppContext provider component, je app ni andar data manage kare che ane localStorage ma save kare che

export default AppContext;
