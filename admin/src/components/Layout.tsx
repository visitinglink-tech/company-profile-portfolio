import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import AdminPanel from './AdminPanel';
import QRGenerator from './QRGenerator';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeView, setActiveView] = useState<'projects' | 'qr-generator'>('projects');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' || 'light';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar 
        theme={theme} 
        onThemeToggle={toggleTheme} 
        activeView={activeView}
        onViewChange={setActiveView}
      />
      <main className="flex-1 md:ml-64 overflow-auto relative z-0">
        {activeView === 'projects' ? children : <QRGenerator />}
      </main>
    </div>
  );
}
