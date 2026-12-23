import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Target,
  MessageSquare,
  Handshake,
  TrendingUp,
  Wallet,
  CheckCircle2,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../store/AppContext';
import { formatRub } from '../utils/format';

// Swiss Industrial muted editorial palette (no neon / no AI blue)
const CHART_COLORS = ['#111214', '#C84B1D', '#1F6E4A', '#6E6B62', '#A66321', '#3E473D'];

export const ExecutiveDashboardPage: React.FC = () => {
  const { deals, enterprises, partners } = useApp();

  const metrics = useMemo(() => {
    const salesDeals = deals.filter((d) => d.pipeline === 'sales');
    const partnerDeals = deals.filter((d) => d.pipeline === 'partners');
    const investorDeals = deals.filter((d) => d.pipeline === 'investors');

    const promisingClients = enterprises.filter((e) => e.score >= 85).length;
    const activeNegotiations = deals.filter((d) =>
      ['Переговоры', 'Договор', 'Согласование условий', 'Проверка проекта'].includes(d.stage)
    ).length;

    const closedDeals = salesDeals.filter((d) => d.stage === 'Оплата');
    const revenue = closedDeals.reduce((sum, d) => sum + d.amount, 0);
    const potentialContractSum = salesDeals
      .filter((d) => d.stage !== 'Оплата')
      .reduce((sum, d) => sum + d.amount, 0);
    const investorPipelineSum = investorDeals.reduce((sum, d) => sum + d.amount, 0);

    const regionMap = new Map<string, { region: string; count: number; amountMln: number }>();
    deals.forEach((d) => {
      const key = d.region || 'Не указан';
      const cur = regionMap.get(key) ?? { region: key, count: 0, amountMln: 0 };
      cur.count += 1;
      cur.amountMln = Number((cur.amountMln + d.amount / 1_000_000).toFixed(1));
      regionMap.set(key, cur);
    });
    const byRegion = Array.from(regionMap.values())
      .sort((a, b) => b.amountMln - a.amountMln)
      .slice(0, 7);

    const industryMap = new Map<string, { name: string; count: number; amountMln: number }>();
    deals.forEach((d) => {
      const key = d.industry || 'Прочее';
      const cur = industryMap.get(key) ?? { name: key, count: 0, amountMln: 0 };
      cur.count += 1;
      cur.amountMln = Number((cur.amountMln + d.amount / 1_000_000).toFixed(1));
      industryMap.set(key, cur);
    });
    const byIndustry = Array.from(industryMap.values()).sort((a, b) => b.count - a.count);

    const channelMap = new Map<string, { channel: string; leads: number; amountMln: number }>();
    deals.forEach((d) => {
      const normalized = d.source.startsWith('Корпоративный сайт')
        ? 'Корпоративный сайт'
        : d.source.startsWith('B2B Intelligence')
        ? 'B2B Intelligence'
        : d.source;
      const cur = channelMap.get(normalized) ?? { channel: normalized, leads: 0, amountMln: 0 };
      cur.leads += 1;
      cur.amountMln = Number((cur.amountMln + d.amount / 1_000_000).toFixed(1));
      channelMap.set(normalized, cur);
    });
    const byChannel = Array.from(channelMap.values()).sort((a, b) => b.leads - a.leads);

    return {
      totalEnterprises: enterprises.length,
      promisingClients,
      activeNegotiations,
      partnersTotal: partners.length,
      partnerDealsCount: partnerDeals.length,
      investorDealsCount: investorDeals.length,
      potentialContractSum,
      investorPipelineSum,
      closedDealsCount: closedDeals.length,
      revenue,
      byRegion,
      byIndustry,
      byChannel,
    };
  }, [deals, enterprises, partners]);

  const kpiCards = [
    {
      label: 'Предприятий в базе',
      value: String(metrics.totalEnterprises),
      sub: `Перспективных (≥85): ${metrics.promisingClients}`,
      icon: Building2,
      link: '/platform/b2b',
    },
    {
      label: 'Активные переговоры',
      value: String(metrics.activeNegotiations),
      sub: 'Во всех 3 воронках CRM',
      icon: MessageSquare,
      link: '/platform/crm?pipeline=sales',
    },
    {
      label: 'Партнёры (база / CRM)',
      value: `${metrics.partnersTotal} / ${metrics.partnerDealsCount}`,
      sub: 'EPC, НИИ, дилеры, СМР',
      icon: Handshake,
      link: '/platform/crm?pipeline=partners',
    },
    {
      label: 'Инвесторы в работе',
      value: String(metrics.investorDealsCount),
      sub: `Потенциал: ${formatRub(metrics.investorPipelineSum)}`,
      icon: TrendingUp,
      link: '/platform/crm?pipeline=investors',
    },
    {
      label: 'Потенциал контрактов',
      value: formatRub(metrics.potentialContractSum),
      sub: 'Воронка оборудования (демо)',
      icon: Target,
      link: '/platform/crm?pipeline=sales',
    },
    {
      label: 'Заключённые сделки / Выручка',
      value: `${metrics.closedDealsCount} · ${formatRub(metrics.revenue)}`,
      sub: 'Этап «Оплата» (демо-данные CRM)',
      icon: Wallet,
      link: '/platform/crm?pipeline=sales',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D8D5CE]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            EXECUTIVE ANALYTICS · ЖИВЫЕ ДАННЫЕ ИЗ CRM
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] mt-1">
            Кабинет руководителя
          </h1>
          <p className="text-sm text-[#57554E] mt-1">
            Показатели, суммы и графики рассчитываются автоматически из базы B2B Intelligence и сделок CRM.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D5CE] text-[#1F6E4A] text-xs font-mono">
          <CheckCircle2 className="w-3.5 h-3.5" />
          LIVE CRM SYNC · ДЕМО
        </span>
      </div>

      {/* KPI Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 border-t border-l border-[#D8D5CE] bg-white">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.link}
              className="p-5 border-r border-b border-[#D8D5CE] hover:bg-[#F5F4F0]/80 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6E6B62]">
                  {card.label}
                </span>
                <div className="flex items-center gap-1">
                  <Icon className="w-4 h-4 text-[#111214]" />
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8E8A80] group-hover:text-[#C84B1D] transition-colors" />
                </div>
              </div>
              <div className="text-2xl font-bold font-mono text-[#111214] mt-2.5">{card.value}</div>
              <div className="text-xs text-[#6E6B62] mt-1">{card.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 p-6 rounded-sm bg-white border border-[#D8D5CE]">
          <h2 className="text-base font-bold text-[#111214] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#C84B1D]" />
            Аналитика по регионам (потенциал, млн ₽)
          </h2>
          <p className="text-xs text-[#6E6B62] mt-0.5 mb-4">Суммарный объём сделок в CRM по регионам</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.byRegion} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DA" />
                <XAxis type="number" stroke="#6E6B62" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="region"
                  width={140}
                  stroke="#3F3E3A"
                  fontSize={11}
                  tickFormatter={(v: string) => (v.length > 20 ? `${v.slice(0, 18)}…` : v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111214',
                    borderColor: '#2A2D33',
                    color: '#F5F4F0',
                    borderRadius: 2,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="amountMln" name="Потенциал (млн ₽)" fill="#111214" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 p-6 rounded-sm bg-white border border-[#D8D5CE]">
          <h2 className="text-base font-bold text-[#111214]">Структура по отраслям (CRM)</h2>
          <p className="text-xs text-[#6E6B62] mt-0.5">Распределение активных сделок и заявок</p>
          <div className="h-56 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.byIndustry}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {metrics.byIndustry.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111214',
                    borderColor: '#2A2D33',
                    color: '#F5F4F0',
                    borderRadius: 2,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
            {metrics.byIndustry.slice(0, 6).map((item, i) => (
              <div key={item.name} className="flex items-center gap-2 truncate">
                <span
                  className="w-2.5 h-2.5 shrink-0"
                  style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                />
                <span className="text-[#3F3E3A] truncate">{item.name}</span>
                <span className="font-mono text-[#6E6B62] ml-auto">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Channels & Recent Deals */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 p-6 rounded-sm bg-white border border-[#D8D5CE]">
          <h2 className="text-base font-bold text-[#111214]">Эффективность каналов привлечения</h2>
          <p className="text-xs text-[#6E6B62] mt-0.5">Количество лидов и потенциальный объём по источникам</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[#6E6B62] font-mono uppercase text-[10px] border-b border-[#D8D5CE]">
                <tr>
                  <th className="pb-2.5">Канал привлечения</th>
                  <th className="pb-2.5 text-right">Лидов</th>
                  <th className="pb-2.5 text-right">Потенциал</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE8E1]">
                {metrics.byChannel.map((ch) => (
                  <tr key={ch.channel}>
                    <td className="py-3 font-medium text-[#111214]">{ch.channel}</td>
                    <td className="py-3 text-right font-mono text-[#111214]">{ch.leads}</td>
                    <td className="py-3 text-right font-mono font-semibold text-[#1F6E4A]">
                      {ch.amountMln} млн ₽
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-6 p-6 rounded-sm bg-white border border-[#D8D5CE]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#111214]">Последние карточки в CRM</h2>
              <p className="text-xs text-[#6E6B62] mt-0.5">Свежие заявки с сайта и из B2B Intelligence</p>
            </div>
            <Link to="/platform/crm" className="text-xs font-mono text-[#C84B1D] hover:underline">
              Все сделки →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#EAE8E1] border-t border-[#EAE8E1]">
            {deals.slice(0, 5).map((d) => (
              <Link
                key={d.id}
                to={`/platform/crm?pipeline=${d.pipeline}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-[#F5F4F0]/70 px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#111214] truncate">{d.companyName}</div>
                  <div className="text-[11px] text-[#6E6B62] truncate">
                    {d.source} · этап «{d.stage}»
                  </div>
                </div>
                <div className="text-xs font-mono font-bold text-[#1F6E4A] shrink-0">
                  {formatRub(d.amount)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
