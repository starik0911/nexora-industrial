import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, KeyRound, Globe } from 'lucide-react';
import { DEMO_USERS } from '../data/demoData';
import { useApp } from '../store/AppContext';

export const LoginPage: React.FC = () => {
  const { login, quickLogin } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_USERS[0].password);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password);
    if (res.ok) {
      navigate('/platform/dashboard');
    } else {
      setError(res.error ?? 'Ошибка входа');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] bg-drafting-grid flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#111214] text-white flex items-center justify-center font-mono text-xs font-bold">
              NX
            </div>
            <div className="text-left leading-tight">
              <div className="text-base font-bold tracking-tight text-[#111214]">NEXORA INDUSTRIAL</div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#6E6B62]">
                Demo Access Portal
              </div>
            </div>
          </Link>
        </div>

        <div className="rounded-sm bg-white border border-[#D8D5CE] p-6 sm:p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#111214]">Вход в платформу</h1>
          <p className="text-xs text-[#57554E] mt-1">
            Демо-авторизация для CRM, B2B Intelligence, Кабинета руководителя и Инвестора
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E8A80] absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] focus:outline-none focus:border-[#111214]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                Пароль
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E8A80] absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] focus:outline-none focus:border-[#111214]"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-sm bg-[#C84B1D]/10 border border-[#C84B1D]/30 text-xs text-[#9E3712]">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Войти в систему
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#EAE8E1]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111214] mb-3">
              <KeyRound className="w-3.5 h-3.5 text-[#C84B1D]" />
              Быстрый вход по демо-роли:
            </div>
            <div className="space-y-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    quickLogin(u.id);
                    navigate(u.role === 'investor' ? '/platform/investor' : '/platform/dashboard');
                  }}
                  className="w-full text-left p-3 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111214]">{u.roleLabel}</span>
                    <span className="text-[11px] font-mono text-[#C84B1D]">Войти →</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#57554E] mt-1">
                    {u.email} / {u.password}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mt-5">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-mono text-[#57554E] hover:text-[#111214]">
            <Globe className="w-3.5 h-3.5" />
            Вернуться на корпоративный сайт
          </Link>
        </div>
      </div>
    </div>
  );
};
