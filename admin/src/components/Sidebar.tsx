import { useState } from 'react';
import { Menu, X, LayoutDashboard, LogOut, Moon, Sun, User, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  activeView: 'projects' | 'qr-generator';
  onViewChange: (view: 'projects' | 'qr-generator') => void;
}

export default function Sidebar({ theme, onThemeToggle, activeView, onViewChange }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems = [
    {
      id: 'projects' as const,
      icon: LayoutDashboard,
      label: 'Projects',
    },
    {
      id: 'qr-generator' as const,
      icon: QrCode,
      label: 'QR Generator',
    }
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg md:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-gray-900 dark:text-white" />
        ) : (
          <Menu className="w-6 h-6 text-gray-900 dark:text-white" />
        )}
      </button>

      <aside
        className={`fixed left-0 top-0 h-screen w-64 border-r transition-all duration-300 md:translate-x-0 sidebar-scrollbar ${
          theme === 'dark' 
            ? 'bg-gradient-to-b from-slate-900 to-slate-800 border-slate-700' 
            : 'bg-gradient-to-b from-gray-50 to-gray-100 border-gray-300'
        } ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ zIndex: 1 }}
      >
        <div className="h-full flex flex-col p-6 space-y-8 overflow-y-auto">
          <div className="pt-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Admin</h1>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-gray-600'}`}>Panel</p>
              </div>
            </div>
          </div>

          <nav className="space-y-2 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onViewChange(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                    isActive
                      ? (theme === 'dark' ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100')
                      : (theme === 'dark' ? 'text-slate-300 hover:bg-slate-700/50 hover:text-white' : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900')
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-colors ${
                    isActive
                      ? (theme === 'dark' ? 'text-blue-400' : 'text-blue-600')
                      : (theme === 'dark' ? 'group-hover:text-blue-400' : 'group-hover:text-blue-600')
                  }`} />
                  <span className={`font-medium ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className={`space-y-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-gray-300'}`}>
            <button
              onClick={onThemeToggle}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                theme === 'dark' 
                  ? 'text-slate-300 hover:bg-slate-700/50 hover:text-white' 
                  : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
              }`}
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-5 h-5 transition-colors group-hover:text-blue-600" />
                  <span className="font-medium">Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-5 h-5 transition-colors group-hover:text-blue-400" />
                  <span className="font-medium">Light Mode</span>
                </>
              )}
            </button>

            <div className={`rounded-lg p-4 space-y-3 ${
              theme === 'dark' ? 'bg-slate-700/30' : 'bg-gray-200/50'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {user?.email?.split('@')[0] || 'User'}
                  </p>
                  <p className={`text-xs truncate ${
                    theme === 'dark' ? 'text-slate-400' : 'text-gray-600'
                  }`}>
                    {user?.email}
                  </p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 rounded-lg transition-all font-medium text-sm"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
