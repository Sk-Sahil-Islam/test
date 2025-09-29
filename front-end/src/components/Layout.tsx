import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Users, Bell } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navigation = [
    { name: 'Client Dashboard', href: '/dashboard', icon: Users, current: location.pathname === '/dashboard' },
    { name: 'Reports', href: '/reports', icon: BarChart3, current: location.pathname === '/reports' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header (no sidebar) */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Credit Risk Analyzer</h1>
                <p className="text-sm text-gray-500">Monitor and evaluate client credit risk</p>
              </div>
            </div>

            {/* Simple top navigation links (replacing sidebar nav)
            <nav className="hidden md:flex items-center gap-4">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`${
                      item.current
                        ? 'text-blue-700'
                        : 'text-gray-600 hover:text-gray-900'
                    } flex items-center gap-2 text-sm font-medium transition-colors duration-200`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav> */}

            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-500">
                <Bell className="h-6 w-6" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">U</span>
                </div>
                <span className="text-sm font-medium text-gray-700">User</span>
              </div>
            </div>
          </div>

          {/* Mobile nav row (optional) */}
          <div className="mt-4 md:hidden flex items-center gap-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    item.current
                      ? 'text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  } flex items-center gap-2 text-sm font-medium transition-colors duration-200`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
