import React, { useState } from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Globe,
  FileText,
  Lock,
  Layers,
  Send,
  AlertCircle,
  Check,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

export const InvestorPortalPage: React.FC = () => {
  const { addDeal, pushToast } = useApp();

  const [fundName, setFundName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [ticket, setTicket] = useState('100000000');
  const [comment, setComment] = useState('');

  const handleRequestNegotiation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundName.trim() || !contactName.trim()) return;

    const deal = addDeal({
      pipeline: 'investors',
      companyName: fundName,
      contactName,
      contactRole: 'Инвестор / Управляющий партнёр',
      phone,
      email,
      region: 'Москва / РФ',
      industry: 'Промышленные инвестиции',
      amount: Number(ticket) || 50000000,
      source: 'Кабинет инвестора (запрос переговоров)',
      summary: comment || 'Запрос на проведение презентации и доступ к Data Room.',
      isDemo: false,
    });

    setFundName('');
    setContactName('');
    setPhone('');
    setEmail('');
    setComment('');

    pushToast({
      title: 'Запрос инвестора передан в CRM',
      description: `${deal.companyName} → воронка «Инвесторы»`,
      actionLabel: 'Открыть воронку инвесторов',
      actionPath: '/platform/crm?pipeline=investors',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D8D5CE]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#1F6E4A]">
            INVESTOR RELATIONS · NEXORA INDUSTRIAL
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] mt-1">
            Кабинет инвестора
          </h1>
          <p className="text-sm text-[#57554E] mt-1">
            Обзор технологии УАП, рынка, стратегии масштабирования, Data Room и запрос переговоров.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D5CE] text-[#9E3712] text-xs font-mono">
          <AlertCircle className="w-3.5 h-3.5 text-[#C84B1D]" />
          Финпоказатели требуют уточнения
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-6 rounded-sm bg-white border border-[#D8D5CE] space-y-4">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase text-[#C84B1D]">
            <Layers className="w-4 h-4" />
            Описание проекта и технологии УАП
          </div>
          <h2 className="text-xl font-bold text-[#111214]">
            Коммерциализация промышленной технологии очистки воды и переработки отходов
          </h2>
          <p className="text-sm text-[#4A4843] leading-relaxed">
            Проект объединяет промышленную технологию УАП (установка активации процессов) и цифровую коммерческую
            экосистему NEXORA INDUSTRIAL: корпоративный сайт, B2B-поиск предприятий и партнёров, трёхворонковую CRM и
            концепцию удалённого мониторинга.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              'Целевой рынок №1: промышленность, АПК, горнодобыча и ЛОС в РФ',
              'Модель выручки: поставки оборудования + сервис + партнёрский канал',
              'Цифровой контур продаж ускоряет выход на ЛПР предприятий и EPC',
              'Архитектура готова к экспорту (СНГ, MENA, международная версия)',
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 text-xs text-[#3F3E3A] p-3 rounded-sm bg-[#F5F4F0] border border-[#EAE8E1]"
              >
                <Check className="w-4 h-4 text-[#1F6E4A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-sm bg-white border border-[#D8D5CE] space-y-4">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase text-[#1F6E4A]">
            <ShieldCheck className="w-4 h-4" />
            Интеллектуальная собственность и внедрения
          </div>
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#111214]">Патентный портфель УАП</span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-white border border-[#D8D5CE] text-[#9E3712]">
                  Уточняется / NDA
                </span>
              </div>
              <p className="text-[#57554E] mt-1.5 leading-relaxed">
                Оригинальные номера патентов, правообладатели и выписки предоставляются из реестра разработчика при
                подписании NDA.
              </p>
            </div>
            <div className="p-3.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#111214]">Реализованные внедрения</span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-white border border-[#D8D5CE] text-[#9E3712]">
                  По запросу
                </span>
              </div>
              <p className="text-[#57554E] mt-1.5 leading-relaxed">
                Акты испытаний, референс-лист и протоколы аккредитованных лабораторий загружаются в Data Room после
                верификации разработчиком.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scaling Roadmap */}
      <div className="p-6 rounded-sm bg-white border border-[#D8D5CE]">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase text-[#C84B1D]">
          <Globe className="w-4 h-4" />
          Рынок и стратегия масштабирования
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {[
            {
              stage: 'ЭТАП 01 · 0–6 МЕС.',
              title: 'Запуск коммерческой машины в РФ',
              desc: 'Упаковка технологии, верификация пилотных кейсов, системный B2B-лидоген по АПК, промпредприятиям и ЛОС.',
            },
            {
              stage: 'ЭТАП 02 · 6–18 МЕС.',
              title: 'Партнёрская EPC- и дилерская сеть',
              desc: 'Подключение проектных институтов, инжиниринговых компаний и контрактной сборки контейнерных модулей УАП.',
            },
            {
              stage: 'ЭТАП 03 · 18+ МЕС.',
              title: 'Экспорт и цифровой сервис',
              desc: 'Выход на рынки СНГ и MENA (EN-локализация), внедрение подписной телеметрии Industrial Water Control.',
            },
          ].map((s) => (
            <div key={s.stage} className="p-5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
              <div className="text-[11px] font-mono text-[#C84B1D]">{s.stage}</div>
              <div className="text-base font-bold text-[#111214] mt-1.5">{s.title}</div>
              <p className="text-xs text-[#57554E] mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Model + Data Room + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-sm bg-white border border-[#D8D5CE]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#111214] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#1F6E4A]" />
                Финансовая модель (структура)
              </h2>
              <span className="text-[11px] font-mono px-2.5 py-0.5 bg-[#F5F4F0] border border-[#D8D5CE] text-[#9E3712]">
                Требует уточнения
              </span>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[#6E6B62] font-mono uppercase text-[10px] border-b border-[#D8D5CE]">
                  <tr>
                    <th className="pb-2.5">Показатель</th>
                    <th className="pb-2.5">Год 1 (Пилот)</th>
                    <th className="pb-2.5">Год 2 (Рост)</th>
                    <th className="pb-2.5">Год 3 (Масштаб)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE8E1] text-[#3F3E3A]">
                  <tr>
                    <td className="py-2.5 font-semibold text-[#111214]">Количество внедрений</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">Уточняется</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">Уточняется</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">Уточняется</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-[#111214]">Средний чек контракта</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">По ТЗ / пробе</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">По ТЗ / пробе</td>
                    <td className="py-2.5 font-mono text-[#9E3712]">По ТЗ / пробе</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-[#111214]">Выручка и EBITDA</td>
                    <td colSpan={3} className="py-2.5 text-[#57554E]">
                      Полная финмодель (Excel) передаётся после подписания NDA и согласования с разработчиком
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-6 rounded-sm bg-white border border-[#D8D5CE]">
            <h2 className="text-base font-bold text-[#111214] flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[#C84B1D]" />
              Документы Data Room
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                'Инвестиционная презентация (Teaser)',
                'Финансовая модель (требует уточнения)',
                'Реестр патентов и ИС (NDA)',
                'Протоколы лабораторных испытаний (NDA)',
              ].map((doc) => (
                <div
                  key={doc}
                  className="flex items-center justify-between p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]"
                >
                  <span className="text-[#111214] font-medium">{doc}</span>
                  <Lock className="w-3.5 h-3.5 text-[#C84B1D] shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contrast Graphite Form -> Investors CRM */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleRequestNegotiation}
            className="p-6 rounded-sm bg-[#111214] text-[#F5F4F0] border border-[#2A2D33] space-y-4"
          >
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#4ADE80]">
                CRM AUTO-SYNC · ИНВЕСТОРЫ
              </div>
              <h2 className="text-lg font-bold text-white mt-0.5">Запрос на переговоры и Data Room</h2>
              <p className="text-xs text-[#9A968C] mt-1">
                Заявка автоматически создаст карточку в воронке «Инвесторы» в CRM.
              </p>
            </div>

            <input
              required
              value={fundName}
              onChange={(e) => setFundName(e.target.value)}
              placeholder="Название фонда / компании / инвестор *"
              className="w-full px-3 py-2.5 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white placeholder:text-[#7E7B73]"
            />
            <input
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Контактное лицо *"
              className="w-full px-3 py-2.5 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white placeholder:text-[#7E7B73]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Телефон *"
                className="px-3 py-2.5 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white placeholder:text-[#7E7B73]"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email *"
                className="px-3 py-2.5 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white placeholder:text-[#7E7B73]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#9A968C] mb-1">
                Ориентировочный объём интереса (₽)
              </label>
              <input
                type="number"
                step={5000000}
                value={ticket}
                onChange={(e) => setTicket(e.target.value)}
                className="w-full px-3 py-2 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white font-mono"
              />
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Комментарий, интересующий формат участия..."
              className="w-full px-3 py-2.5 rounded-sm bg-[#1A1C20] border border-[#2E3138] text-xs text-white placeholder:text-[#7E7B73] resize-none"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Запросить переговоры (в CRM)
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
