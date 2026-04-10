import { useState, useEffect } from 'react';
import { AppState, Transaction, Skill, Task } from '../types';

const STORAGE_KEY = 'zenith_app_data';

const initialState: AppState = {
  transactions: [],
  skills: [],
  tasks: [],
  userName: 'User',
  currency: 'USD',
};

export function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newT = { ...t, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, transactions: [newT, ...prev.transactions] }));
  };

  const addSkill = (s: Omit<Skill, 'id' | 'createdAt'>) => {
    const newS = { ...s, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setState(prev => ({ ...prev, skills: [newS, ...prev.skills] }));
  };

  const updateSkillProgress = (id: string, progress: number) => {
    setState(prev => ({
      ...prev,
      skills: prev.skills.map(s => s.id === id ? { ...s, progress } : s)
    }));
  };

  const deleteSkill = (id: string) => {
    setState(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.id !== id)
    }));
  };

  const addTask = (t: Omit<Task, 'id'>) => {
    const newT = { ...t, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, tasks: [newT, ...prev.tasks] }));
  };

  const toggleTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  };

  const deleteTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  const setCurrency = (currency: 'USD' | 'INR') => {
    setState(prev => ({ ...prev, currency }));
  };

  const updateProfile = (profile: Partial<Pick<AppState, 'userName' | 'userBio' | 'userGoal' | 'userAvatar'>>) => {
    setState(prev => ({ ...prev, ...profile }));
  };

  const exportToCSV = () => {
    const headers = ['Type', 'Category', 'Amount', 'Date', 'Note'];
    const rows = state.transactions.map(t => [t.type, t.category, t.amount, t.date, t.note || '']);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "zenith_finances.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    state,
    addTransaction,
    addSkill,
    updateSkillProgress,
    deleteSkill,
    addTask,
    toggleTask,
    deleteTask,
    setCurrency,
    updateProfile,
    exportToCSV,
  };
}
