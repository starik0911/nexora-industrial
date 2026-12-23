import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Droplets,
  Zap,
  Gauge,
  AlertTriangle,
  Bell,
  Wrench,
  Download,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { exportRowsToCsv } from '../utils/format';
import { useApp } from '../store/AppContext';

interface DemoSite {
  id: string;
  name: string;
  region: string;
  status: 'В норме' | 'Требует внимания ТО';
  baseFlow: number;
  basePower: number;
  basePh: number;
}

const DEMO_SITES: DemoSite[] = [
  {
    id: 'site-1',
    name: 'Площадка №1 · Модуль УАП-Пром (Симуляция)',
    region: 'Свердловская область',
    status: 'В норме',
    baseFlow: 480,
    basePower: 34.2,
    basePh: 7.1,
  },
  {
    id: 'site-2',
    name: 'Площадка №2 · АгроКомплекс ЛОС (Симуляция)',
    region: 'Белгородская область',
    status: 'В норме',
    baseFlow: 620,
    basePower: 41.8,
    basePh: 7.3,
  },
  {
    id: 'site-3',
    name: 'Площадка №3 · Шахтные воды (Симуляция)',
    region: 'Кемеровская область',
    status: 'Требует внимания ТО',
    baseFlow: 890,
    basePower: 58.5,
    basePh: 6.7,
  },
];

export const WaterControlPage: React.FC = () => {
  const { pushToast } = useApp();
  const [siteId, setSiteId] = useState(DEMO_SITES[0].id);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 3500);
    return () => clearInterval(timer);
  }, []);

  const site = DEMO_SITES.find((s) => s.id === siteId) ?? DEMO_SITES[0];
  const jitter = Math.sin(tick * 0.9);
  const liveFlow = Math.round(site.baseFlow + jitter * 12);
  const livePower = Number((site.basePower + jitter * 0.8).toFixed(1));
  const livePh = Number((site.basePh + jitter * 0.08).toFixed(2));

  const chartData = Array.from({ length: 12 }, (_, idx) => {
    const hour = `${String(idx * 2).padStart(2, '0')}:00`;
    const wave = Math.sin((idx + tick * 0.25) * 0.7);
    return {
      time: hour,
      flow: Math.round(site.baseFlow + wave * 28),
      power: Number((site.basePower + wave * 2.4).toFixed(1)),
      ph: Number((site.basePh + wave * 0.12).toFixed(2)),
    };
  });

  const events = [
    { time: '14:22', level: 'info', text: 'Плановый опрос датчиков pH и расхода выполнен успешно (симуляция)' },
    { time: '12:05', level: 'info', text: 'Стабильный режим работы камеры активации УАП' },
    {
      time: '09:40',
      level: 'warn',
      text: 'Напоминание: плановая калибровка датчика pH через 5 дней (симуляция)',
    },
    { time: '06:00', level: 'info', text: 'Сформирован суточный сменный журнал показателей' },
  ];

  const maintenance = [
    { item: 'Калибровка датчика pH (выходной контур)', due: '2026-12-28', status: 'Запланировано' },
    { item: 'Инспекция насосной группы и уплотнений', due: '2027-01-10', status: 'В графике' },
    { item: 'Промывка узла предочистки', due: '2027-01-18', status: 'В графике' },
  ];

  const handleExportReport = () => {
    exportRowsToCsv(
      `water_control_sim_${site.id}.csv`,
      chartData.map((r) => ({
        Площадка: site.name,
        Время: r.time,
        Объём_м3_сут: r.flow,
        Энергопотребление_кВт: r.power,
        pH: r.ph,
        Примечание: 'Симулированные демо-данные',
      }))
    );
    pushToast({
      title: 'Демо-отчёт выгружен (CSV)',
      description: 'Отчёт содержит симулированные показатели мониторинга.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D8D5CE]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            INDUSTRIAL WATER CONTROL · КОНЦЕПЦИЯ SCADA / ТЕЛЕМЕТРИИ
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] mt-1">
            Удалённый мониторинг очистных сооружений (Демо)
          </h1>
          <p className="text-sm text-[#57554E] mt-1">
            Концепция будущей интеграции установок УАП с промышленными контроллерами (только чтение).
          </p>
        </div>

        <button
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white text-xs font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Выгрузить демо-отчёт (CSV)
        </button>
      </div>

      {/* Explicit Simulation Disclaimer */}
      <div className="p-4 rounded-sm bg-white border border-[#D8D5CE] border-l-4 border-l-[#C84B1D] flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#C84B1D] shrink-0 mt-0.5" />
        <div className="text-xs text-[#3F3E3A] leading-relaxed">
          <strong className="text-[#111214]">Исключительно демонстрационный режим:</strong> все телеметрические
          показатели, графики и события являются <strong>симулированными</strong>. Реальное дистанционное управление
          промышленным оборудованием и контроллерами отключено.
        </div>
      </div>

      {/* Site Selector with Motion layoutId */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {DEMO_SITES.map((s) => {
          const active = site.id === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSiteId(s.id)}
              className={`relative p-4 rounded-sm border text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#111214] text-white'
                  : 'bg-white border-[#D8D5CE] text-[#3F3E3A] hover:border-[#111214]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="water-site-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 35 }}
                  className="absolute inset-0 bg-[#111214] rounded-sm"
                />
              )}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="text-xs font-bold truncate">{s.name}</span>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    s.status === 'В норме' ? 'bg-[#1F6E4A]' : 'bg-[#C84B1D]'
                  }`}
                />
              </div>
              <div className={`relative z-10 text-[11px] font-mono mt-1 ${active ? 'text-[#9A968C]' : 'text-[#6E6B62]'}`}>
                {s.region}
              </div>
            </button>
          );
        })}
      </div>

      {/* Telemetry Readouts Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border-t border-l border-[#D8D5CE] bg-white">
        <div className="p-5 border-r border-b border-[#D8D5CE]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#6E6B62]">
            <span>Объём очищенной воды</span>
            <Droplets className="w-4 h-4 text-[#111214]" />
          </div>
          <div className="text-2xl font-mono font-bold text-[#111214] mt-2.5">{liveFlow} м³/сут</div>
          <div className="text-[11px] text-[#8E8A80] mt-1">Симуляция потока (read-only)</div>
        </div>

        <div className="p-5 border-r border-b border-[#D8D5CE]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#6E6B62]">
            <span>Энергопотребление</span>
            <Zap className="w-4 h-4 text-[#C84B1D]" />
          </div>
          <div className="text-2xl font-mono font-bold text-[#111214] mt-2.5">{livePower} кВт</div>
          <div className="text-[11px] text-[#8E8A80] mt-1">Мгновенная нагрузка (симуляция)</div>
        </div>

        <div className="p-5 border-r border-b border-[#D8D5CE]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#6E6B62]">
            <span>Уровень pH (выход)</span>
            <Gauge className="w-4 h-4 text-[#1F6E4A]" />
          </div>
          <div className="text-2xl font-mono font-bold text-[#1F6E4A] mt-2.5">{livePh} pH</div>
          <div className="text-[11px] text-[#8E8A80] mt-1">Целевой диапазон: 6.5 – 8.5</div>
        </div>

        <div className="p-5 border-r border-b border-[#D8D5CE]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#6E6B62]">
            <span>Состояние оборудования</span>
            <Activity className="w-4 h-4 text-[#111214]" />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            {site.status === 'В норме' ? (
              <CheckCircle2 className="w-5 h-5 text-[#1F6E4A]" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#C84B1D]" />
            )}
            <span className="text-lg font-bold text-[#111214]">{site.status}</span>
          </div>
          <div className="text-[11px] text-[#8E8A80] mt-1">Управление отключено</div>
        </div>
      </div>

      {/* Telemetry Chart */}
      <div className="p-6 rounded-sm bg-white border border-[#D8D5CE]">
        <h2 className="text-base font-bold text-[#111214] mb-1">График работы установки за 24 часа (симуляция)</h2>
        <p className="text-xs text-[#6E6B62] mb-4">Объём очищенной воды (м³/сут) и энергопотребление (кВт)</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DA" />
              <XAxis dataKey="time" stroke="#6E6B62" fontSize={11} />
              <YAxis stroke="#6E6B62" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111214',
                  borderColor: '#2A2D33',
                  color: '#F5F4F0',
                  borderRadius: 2,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="flow"
                name="Объём (м³/сут)"
                stroke="#111214"
                fill="#111214"
                fillOpacity={0.08}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="power"
                name="Мощность (кВт)"
                stroke="#C84B1D"
                fill="transparent"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Events & Maintenance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
          <h2 className="text-base font-bold text-[#111214] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#C84B1D]" />
            Журнал событий и уведомления
          </h2>
          <div className="divide-y divide-[#EAE8E1] border-t border-[#EAE8E1]">
            {events.map((ev, i) => (
              <div key={i} className="flex items-start gap-3 py-3 text-xs">
                <span className="font-mono text-[#8E8A80] shrink-0">{ev.time}</span>
                <span className={ev.level === 'warn' ? 'text-[#9E3712] font-medium' : 'text-[#3F3E3A]'}>
                  {ev.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
          <h2 className="text-base font-bold text-[#111214] flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#C84B1D]" />
            Регламент технического обслуживания
          </h2>
          <div className="divide-y divide-[#EAE8E1] border-t border-[#EAE8E1]">
            {maintenance.map((m) => (
              <div key={m.item} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="text-[#111214] font-medium">{m.item}</div>
                  <div className="text-[11px] font-mono text-[#6E6B62] mt-0.5">Дата: {m.due}</div>
                </div>
                <span className="px-2.5 py-1 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#111214] font-mono text-[10px] shrink-0">
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
