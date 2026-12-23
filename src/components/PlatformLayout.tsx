import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  SearchCode,
  Kanban,
  TrendingUp,
  Activity,
  Globe,
  RotateCcw,
  LogOut,
  Menu,
  X,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

export const PlatformLayout: React.FC = () => {
  const { currentUser, logout, resetDemoData, deals } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/platform/dashboard', label: 'Кабинет руководителя', icon: LayoutDashboard },
    { to: '/platform/b2b', label: 'B2B Intelligence', icon: SearchCode, badge: '2 режима' },
    { to: '/platform/crm', label: 'CRM (3 воронки)', icon: Kanban, badge: String(deals.length) },
    { to: '/platform/investor', label: 'Кабинет инвестора', icon: TrendingUp },
    { to: '/platform/monitoring', label: 'Industrial Water Control', icon: Activity, badge: 'Симуляция' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#111214] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#111214]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Charcoal Graphite Precision Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-[#111214] text-[#F5F4F0] border-r border-[#24262B] flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#24262B]">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-[#C84B1D] text-white flex items-center justify-center font-mono text-xs font-bold">
                NX
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight text-white">NEXORA</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#9A968C]">
                  INDUSTRIAL OS
                </div>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#9A968C] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3 space-y-1">
            <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-[#6E6B62]">
              Модули экосистемы
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 px-3 py-2.5 rounded-sm text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#222429] text-white border-l-2 border-[#C84B1D]'
                        : 'text-[#A5A29B] hover:text-white hover:bg-[#1A1C20] border-l-2 border-transparent'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#24262B] text-[#D8D5CE] shrink-0">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          <div className="px-3 pt-2">
            <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-[#6E6B62]">
              Внешний контур
            </div>
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-xs font-semibold text-[#A5A29B] hover:text-white hover:bg-[#1A1C20] transition-colors"
            >
              <Globe className="w-4 h-4" />
              Корпоративный сайт
            </Link>
          </div>
        </div>

        <div className="p-3 border-t border-[#24262B] space-y-2.5">
          <button
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-[#1C1E22] hover:bg-[#26282E] border border-[#32353D] text-[#E87A4E] text-xs font-mono font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сбросить демо-данные
          </button>

          {currentUser ? (
            <div className="p-2.5 rounded-sm bg-[#181A1E] border border-[#24262B] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-sm bg-[#2A2D33] text-white flex items-center justify-center text-xs font-mono font-bold shrink-0">
                  {currentUser.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{currentUser.name}</div>
                  <div className="text-[10px] text-[#8E8A80] truncate">{currentUser.roleLabel}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Сменить пользователя / Выйти"
                className="p-1.5 text-[#8E8A80] hover:text-[#E87A4E] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-[#C84B1D] text-white text-xs font-semibold"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Войти (Демо)
            </Link>
          )}
        </div>
      </aside>

      {/* Main Light Architectural Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#111214] text-white border-b border-[#24262B] flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 text-[#D8D5CE] hover:text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold tracking-tight">NEXORA INDUSTRIAL</span>
          <Link to="/" className="text-xs font-mono text-[#E87A4E]">
            Сайт
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
