import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  Building2,
  Handshake,
  Sparkles,
  FileText,
  Download,
  Upload,
  CheckCircle2,
  PlusCircle,
  ExternalLink,
  AlertTriangle,
  Database,
  X,
  Copy,
  Check,
  Filter,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  PARTNER_CATEGORIES,
  type BusinessSize,
  type EnterpriseLead,
  type PartnerCategory,
  type PartnerLead,
} from '../types';
import {
  downloadTextFile,
  exportRowsToCsv,
  exportRowsToXlsx,
  formatRub,
  generateEnterpriseProposalText,
  generatePartnerProposalText,
} from '../utils/format';

export const B2BIntelligencePage: React.FC = () => {
  const {
    enterprises,
    partners,
    addEnterpriseToCrm,
    addPartnerToCrm,
    importEnterprises,
    importPartners,
    pushToast,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mode = searchParams.get('mode') === 'partners' ? 'partners' : 'enterprises';
  const setMode = (m: 'enterprises' | 'partners') => setSearchParams({ mode: m });

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('Все регионы');
  const [industryFilter, setIndustryFilter] = useState('Все отрасли');
  const [sizeFilter, setSizeFilter] = useState<string>('Любой размер');
  const [categoryFilter, setCategoryFilter] = useState<string>('Все категории');

  const [selectedEnterprise, setSelectedEnterprise] = useState<EnterpriseLead | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<PartnerLead | null>(null);
  const [proposalText, setProposalText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const enterpriseRegions = useMemo(
    () => ['Все регионы', ...Array.from(new Set(enterprises.map((e) => e.region)))],
    [enterprises]
  );
  const enterpriseIndustries = useMemo(
    () => ['Все отрасли', ...Array.from(new Set(enterprises.map((e) => e.industry)))],
    [enterprises]
  );
  const partnerRegions = useMemo(
    () => ['Все регионы', ...Array.from(new Set(partners.map((p) => p.region)))],
    [partners]
  );

  const filteredEnterprises = useMemo(() => {
    return enterprises
      .filter((e) => {
        if (query && !`${e.name} ${e.industry} ${e.region} ${e.contactName}`.toLowerCase().includes(query.toLowerCase())) {
          return false;
        }
        if (regionFilter !== 'Все регионы' && e.region !== regionFilter) return false;
        if (industryFilter !== 'Все отрасли' && e.industry !== industryFilter) return false;
        if (sizeFilter !== 'Любой размер' && e.size !== sizeFilter) return false;
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [enterprises, query, regionFilter, industryFilter, sizeFilter]);

  const filteredPartners = useMemo(() => {
    return partners
      .filter((p) => {
        if (query && !`${p.name} ${p.specialization} ${p.region} ${p.category}`.toLowerCase().includes(query.toLowerCase())) {
          return false;
        }
        if (regionFilter !== 'Все регионы' && p.region !== regionFilter) return false;
        if (categoryFilter !== 'Все категории' && p.category !== categoryFilter) return false;
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [partners, query, regionFilter, categoryFilter]);

  const handleExport = (format: 'csv' | 'xlsx') => {
    if (mode === 'enterprises') {
      const rows = filteredEnterprises.map((e) => ({
        Название: e.name,
        Отрасль: e.industry,
        Регион: e.region,
        Размер: e.size,
        Контакт: e.contactName,
        Должность: e.contactRole,
        Телефон: e.phone,
        Email: e.email,
        Источник: e.sourceType,
        Скоринг: e.score,
        Бюджет_ориентир_RUB: e.estimatedBudget,
        Демо_запись: e.isDemo ? 'Да' : 'Нет',
      }));
      if (format === 'csv') exportRowsToCsv('nexora_enterprises_demo.csv', rows);
      else exportRowsToXlsx('nexora_enterprises_demo.xlsx', 'Предприятия', rows);
    } else {
      const rows = filteredPartners.map((p) => ({
        Название: p.name,
        Категория: p.category,
        Специализация: p.specialization,
        Регион: p.region,
        Контакт: p.contactName,
        Телефон: p.phone,
        Email: p.email,
        Формат: p.cooperationFormat,
        Источник: p.sourceType,
        Скоринг: p.score,
        Демо_запись: p.isDemo ? 'Да' : 'Нет',
      }));
      if (format === 'csv') exportRowsToCsv('nexora_partners_demo.csv', rows);
      else exportRowsToXlsx('nexora_partners_demo.xlsx', 'Партнёры', rows);
    }
    pushToast({
      title: `База экспортирована (${format.toUpperCase()})`,
      description: `Выгружено записей: ${mode === 'enterprises' ? filteredEnterprises.length : filteredPartners.length}`,
      variant: 'info',
    });
  };

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        pushToast({
          title: 'CSV-файл пуст или содержит только заголовок',
          description: 'Формат: Название;Отрасль/Категория;Регион;Контакт;Телефон;Email',
          variant: 'warning',
        });
        return;
      }
      const sep = lines[0].includes(';') ? ';' : ',';
      const dataLines = lines.slice(1);
      if (mode === 'enterprises') {
        const imported: EnterpriseLead[] = dataLines.map((line, idx) => {
          const cols = line.split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
          return {
            id: `imp-ent-${Date.now()}-${idx}`,
            name: cols[0] || `Импортированное предприятие #${idx + 1}`,
            industry: cols[1] || 'Промышленность',
            region: cols[2] || 'Россия',
            size: 'Крупный бизнес' as BusinessSize,
            innMock: 'Импорт CSV',
            website: '—',
            contactName: cols[3] || 'Контакт уточняется',
            contactRole: 'Представитель',
            phone: cols[4] || '—',
            email: cols[5] || '—',
            sourceType: 'CSV-импорт',
            sourceNote: `Загружено из файла ${file.name}`,
            aiNeedAnalysis:
              'Автоматический первичный профиль после CSV-импорта. Рекомендуется квалификационный звонок и запрос состава стоков.',
            painPoints: ['Требуется первичная диагностика очистных сооружений'],
            recommendedSolution: 'Подбор конфигурации УАП по опросному листу',
            score: 75 + (idx % 18),
            estimatedBudget: 28000000,
            isDemo: false,
          };
        });
        importEnterprises(imported);
      } else {
        const imported: PartnerLead[] = dataLines.map((line, idx) => {
          const cols = line.split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
          const cat = PARTNER_CATEGORIES.includes(cols[1] as PartnerCategory)
            ? (cols[1] as PartnerCategory)
            : 'Инжиниринговые компании';
          return {
            id: `imp-prt-${Date.now()}-${idx}`,
            name: cols[0] || `Импортированный партнёр #${idx + 1}`,
            category: cat,
            specialization: cols[6] || 'Промышленный инжиниринг и водоочистка',
            region: cols[2] || 'Россия',
            website: '—',
            contactName: cols[3] || 'Контакт уточняется',
            contactRole: 'Руководитель направления',
            phone: cols[4] || '—',
            email: cols[5] || '—',
            cooperationFormat: 'Совместная реализация проектов УАП',
            aiSynergyAnalysis: 'Запись загружена через CSV-импорт. Требуется согласование партнёрских условий.',
            score: 76 + (idx % 16),
            estimatedAnnualVolume: 50000000,
            sourceType: 'CSV-импорт',
            sourceNote: `Загружено из файла ${file.name}`,
            isDemo: false,
          };
        });
        importPartners(imported);
      }
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCopyProposal = () => {
    if (!proposalText) return;
    navigator.clipboard?.writeText(proposalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scoreStyle = (score: number) => {
    if (score >= 88) return 'bg-[#1F6E4A]/10 border-[#1F6E4A]/35 text-[#1F6E4A]';
    if (score >= 80) return 'bg-[#111214]/5 border-[#111214]/25 text-[#111214]';
    return 'bg-[#C84B1D]/10 border-[#C84B1D]/30 text-[#9E3712]';
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D8D5CE]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            NEXORA B2B INTELLIGENCE · УНИВЕРСАЛЬНЫЙ МОДУЛЬ ПОИСКА
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] mt-1">
            Поиск промышленных предприятий и B2B-партнёров
          </h1>
          <p className="text-sm text-[#57554E] mt-1">
            Скоринг перспективности 0–100, ИИ-анализ потребности, генератор персонального КП и выгрузка в CRM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleCsvImport} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-white hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#C84B1D]" />
            Импорт CSV
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-white hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#1F6E4A]" />
            Экспорт CSV
          </button>
          <button
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Экспорт XLSX
          </button>
        </div>
      </div>

      {/* Honest Demo & Source Connectors Strip */}
      <div className="rounded-sm bg-white border border-[#D8D5CE] border-l-4 border-l-[#C84B1D] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-[#C84B1D] shrink-0 mt-0.5" />
          <div className="text-xs text-[#4A4843] leading-relaxed">
            <strong className="text-[#111214]">Демонстрационный режим базы:</strong> записи промаркированы бейджем{' '}
            <span className="font-mono px-1 bg-[#F5F4F0] border border-[#D8D5CE]">ДЕМО</span> и не выдаются за живой
            парсинг. Доступен рабочий <strong>импорт CSV</strong> и архитектура подключения внешних источников.
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
          {['Бизнес-каталоги', 'Официальные сайты', 'Закупки', 'Отраслевые реестры'].map((src) => (
            <span
              key={src}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#57554E]"
            >
              <Database className="w-3 h-3 text-[#6E6B62]" />
              {src}
            </span>
          ))}
        </div>
      </div>

      {/* 2 Modes Switcher with Motion layoutId */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(
          [
            {
              id: 'enterprises' as const,
              icon: Building2,
              title: 'Режим 1: Промышленные предприятия',
              sub: 'Покупатели оборудования УАП · АПК, ГОК, химия, ЛОС',
              count: enterprises.length,
            },
            {
              id: 'partners' as const,
              icon: Handshake,
              title: 'Режим 2: Поиск B2B-партнёров',
              sub: '7 категорий: инжиниринг, НИИ, дилеры, СМР, экспорт',
              count: partners.length,
            },
          ]
        ).map((tab) => {
          const active = mode === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setMode(tab.id);
                setRegionFilter('Все регионы');
              }}
              className={`relative flex items-center justify-between p-4 rounded-sm border text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#111214] text-white'
                  : 'bg-white border-[#D8D5CE] text-[#3F3E3A] hover:border-[#111214]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="b2b-mode-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 35 }}
                  className="absolute inset-0 bg-[#111214] rounded-sm"
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Icon className={`w-5 h-5 ${active ? 'text-[#E87A4E]' : 'text-[#6E6B62]'}`} />
                <div>
                  <div className="text-sm font-bold">{tab.title}</div>
                  <div className={`text-xs mt-0.5 ${active ? 'text-[#A5A29B]' : 'text-[#6E6B62]'}`}>{tab.sub}</div>
                </div>
              </div>
              <span
                className={`relative z-10 text-xs font-mono px-2.5 py-1 rounded-sm ${
                  active ? 'bg-[#24262B] text-white' : 'bg-[#F5F4F0] text-[#111214]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="p-3.5 rounded-sm bg-white border border-[#D8D5CE] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8A80] absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию, региону, контакту..."
            className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
          />
        </div>

        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="px-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] focus:outline-none focus:border-[#111214]"
        >
          {(mode === 'enterprises' ? enterpriseRegions : partnerRegions).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {mode === 'enterprises' ? (
          <>
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="px-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] focus:outline-none focus:border-[#111214]"
            >
              {enterpriseIndustries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="px-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] focus:outline-none focus:border-[#111214]"
            >
              <option value="Любой размер">Любой размер бизнеса</option>
              <option value="Холдинг">Холдинг</option>
              <option value="Крупный бизнес">Крупный бизнес</option>
              <option value="Средний бизнес">Средний бизнес</option>
            </select>
          </>
        ) : (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] focus:outline-none focus:border-[#111214]"
          >
            <option value="Все категории">Все 7 категорий партнёров</option>
            {PARTNER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Cards Grid */}
      {mode === 'enterprises' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredEnterprises.map((ent) => (
            <div
              key={ent.id}
              className="p-5 rounded-sm bg-white border border-[#D8D5CE] hover:border-[#111214] transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#111214]">{ent.name}</h3>
                      {ent.isDemo && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#6E6B62]">
                          ДЕМО
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#6E6B62] mt-1">
                      {ent.industry} · {ent.region} · {ent.size}
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-sm border text-center shrink-0 ${scoreStyle(ent.score)}`}>
                    <div className="text-sm font-mono font-bold leading-none">{ent.score}</div>
                    <div className="text-[9px] font-mono uppercase mt-0.5">score</div>
                  </div>
                </div>

                <div className="mt-3.5 p-3 rounded-sm bg-[#F5F4F0] border border-[#EAE8E1] text-xs text-[#3F3E3A] leading-relaxed">
                  <div className="flex items-center gap-1.5 text-[#111214] font-semibold mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#C84B1D]" />
                    ИИ-анализ потенциальной потребности
                  </div>
                  {ent.aiNeedAnalysis}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="text-[#6E6B62]">
                    Контакт: <span className="text-[#111214] font-medium">{ent.contactName}</span>
                  </div>
                  <div className="text-[#6E6B62]">
                    Источник: <span className="text-[#111214] font-mono">{ent.sourceType}</span>
                  </div>
                  <div className="text-[#57554E] font-mono">{ent.phone}</div>
                  <div className="text-[#6E6B62]">
                    Потенциал:{' '}
                    <span className="text-[#1F6E4A] font-mono font-semibold">{formatRub(ent.estimatedBudget)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE8E1] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedEnterprise(ent);
                      setProposalText(null);
                    }}
                    className="px-3 py-1.5 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] transition-colors cursor-pointer"
                  >
                    Карточка
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEnterprise(ent);
                      setProposalText(generateEnterpriseProposalText(ent));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white hover:bg-[#F5F4F0] border border-[#111214] text-xs font-semibold text-[#111214] transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#C84B1D]" />
                    Сгенерировать КП
                  </button>
                </div>

                {ent.addedToCrmDealId ? (
                  <button
                    onClick={() => navigate('/platform/crm?pipeline=sales')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1F6E4A]/10 border border-[#1F6E4A]/35 text-xs font-semibold text-[#1F6E4A] cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    В CRM · Открыть
                  </button>
                ) : (
                  <button
                    onClick={() => addEnterpriseToCrm(ent.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Добавить в CRM
                  </button>
                )}
              </div>
            </div>
          ))}
          {filteredEnterprises.length === 0 && (
            <div className="lg:col-span-2 p-10 text-center rounded-sm bg-white border border-[#D8D5CE] text-[#6E6B62] text-sm">
              <Filter className="w-5 h-5 mx-auto mb-2" />
              По заданным фильтрам предприятия не найдены.
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredPartners.map((prt) => (
            <div
              key={prt.id}
              className="p-5 rounded-sm bg-white border border-[#D8D5CE] hover:border-[#111214] transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#111214]">{prt.name}</h3>
                      {prt.isDemo && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#6E6B62]">
                          ДЕМО
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#C84B1D] font-medium mt-1">
                      {prt.category} · <span className="text-[#6E6B62]">{prt.region}</span>
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-sm border text-center shrink-0 ${scoreStyle(prt.score)}`}>
                    <div className="text-sm font-mono font-bold leading-none">{prt.score}</div>
                    <div className="text-[9px] font-mono uppercase mt-0.5">score</div>
                  </div>
                </div>

                <p className="text-xs text-[#3F3E3A] mt-3">{prt.specialization}</p>

                <div className="mt-3 p-3 rounded-sm bg-[#F5F4F0] border border-[#EAE8E1] text-xs text-[#3F3E3A] leading-relaxed">
                  <div className="text-[#111214] font-semibold mb-1">Формат сотрудничества:</div>
                  <div>{prt.cooperationFormat}</div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="text-[#6E6B62]">
                    Контакт: <span className="text-[#111214] font-medium">{prt.contactName}</span>
                  </div>
                  <div className="text-[#6E6B62]">
                    Источник: <span className="text-[#111214] font-mono">{prt.sourceType}</span>
                  </div>
                  <div className="text-[#57554E] font-mono">{prt.phone}</div>
                  <div className="text-[#6E6B62]">
                    Потенциал/год:{' '}
                    <span className="text-[#1F6E4A] font-mono font-semibold">
                      {formatRub(prt.estimatedAnnualVolume)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE8E1] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedPartner(prt);
                      setProposalText(null);
                    }}
                    className="px-3 py-1.5 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] cursor-pointer"
                  >
                    Карточка
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPartner(prt);
                      setProposalText(generatePartnerProposalText(prt));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white hover:bg-[#F5F4F0] border border-[#111214] text-xs font-semibold text-[#111214] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#C84B1D]" />
                    Предложение
                  </button>
                </div>

                {prt.addedToCrmDealId ? (
                  <button
                    onClick={() => navigate('/platform/crm?pipeline=partners')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1F6E4A]/10 border border-[#1F6E4A]/35 text-xs font-semibold text-[#1F6E4A] cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    В воронке · Открыть
                  </button>
                ) : (
                  <button
                    onClick={() => addPartnerToCrm(prt.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white text-xs font-semibold cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    В воронку партнёров
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Proposal Modal (Motion AnimatePresence) */}
      <AnimatePresence>
        {(selectedEnterprise || selectedPartner) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedEnterprise(null);
                setSelectedPartner(null);
                setProposalText(null);
              }}
              className="fixed inset-0 bg-[#111214]/65 backdrop-blur-[2px]"
            />

            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 bg-white border border-[#D8D5CE] rounded-sm max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#D8D5CE] bg-[#F5F4F0]">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
                    {selectedEnterprise ? 'Карточка промышленного предприятия' : 'Карточка B2B-партнёра'}
                  </div>
                  <h3 className="text-lg font-bold text-[#111214] mt-0.5">
                    {selectedEnterprise ? selectedEnterprise.name : selectedPartner?.name}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedEnterprise(null);
                    setSelectedPartner(null);
                    setProposalText(null);
                  }}
                  className="p-1.5 text-[#57554E] hover:text-[#111214] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {selectedEnterprise && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Контактное лицо</div>
                        <div className="font-bold text-[#111214] mt-1">{selectedEnterprise.contactName}</div>
                        <div className="text-[#57554E]">{selectedEnterprise.contactRole}</div>
                      </div>
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Контакты</div>
                        <div className="font-mono text-[#111214] mt-1">{selectedEnterprise.phone}</div>
                        <div className="text-[#C84B1D] truncate">{selectedEnterprise.email}</div>
                      </div>
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Источник и скоринг</div>
                        <div className="font-bold text-[#111214] mt-1">{selectedEnterprise.sourceType}</div>
                        <div className="text-[#1F6E4A] font-mono font-bold">
                          Оценка: {selectedEnterprise.score} / 100
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] space-y-2 text-xs">
                      <div className="font-bold text-[#111214] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#C84B1D]" />
                        ИИ-анализ потребности и рекомендации
                      </div>
                      <p className="text-[#3F3E3A] leading-relaxed">{selectedEnterprise.aiNeedAnalysis}</p>
                      <ul className="list-disc list-inside text-[#57554E] space-y-1 pt-1">
                        {selectedEnterprise.painPoints.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                      <div className="pt-2 text-[#111214]">
                        <span className="text-[#6E6B62]">Рекомендуемое решение: </span>
                        {selectedEnterprise.recommendedSolution}
                      </div>
                    </div>
                  </>
                )}

                {selectedPartner && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Контактное лицо</div>
                        <div className="font-bold text-[#111214] mt-1">{selectedPartner.contactName}</div>
                        <div className="text-[#57554E]">{selectedPartner.contactRole}</div>
                      </div>
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Контакты</div>
                        <div className="font-mono text-[#111214] mt-1">{selectedPartner.phone}</div>
                        <div className="text-[#C84B1D] truncate">{selectedPartner.email}</div>
                      </div>
                      <div className="p-3 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                        <div className="text-[#6E6B62]">Категория и скоринг</div>
                        <div className="font-bold text-[#111214] mt-1">{selectedPartner.category}</div>
                        <div className="text-[#1F6E4A] font-mono font-bold">
                          Оценка: {selectedPartner.score} / 100
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] space-y-2 text-xs">
                      <div className="font-bold text-[#111214]">Анализ синергии и формат сотрудничества</div>
                      <p className="text-[#3F3E3A] leading-relaxed">{selectedPartner.aiSynergyAnalysis}</p>
                      <div className="pt-1 text-[#111214]">
                        <span className="text-[#6E6B62]">Формат: </span>
                        {selectedPartner.cooperationFormat}
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[#111214] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#C84B1D]" />
                      Персональное коммерческое предложение (Генератор КП)
                    </div>
                    {!proposalText && (
                      <button
                        onClick={() =>
                          setProposalText(
                            selectedEnterprise
                              ? generateEnterpriseProposalText(selectedEnterprise)
                              : selectedPartner
                              ? generatePartnerProposalText(selectedPartner)
                              : ''
                          )
                        }
                        className="px-3.5 py-1.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white text-xs font-semibold cursor-pointer"
                      >
                        Сформировать текст КП
                      </button>
                    )}
                  </div>

                  {proposalText && (
                    <div className="space-y-2">
                      <textarea
                        rows={11}
                        value={proposalText}
                        onChange={(e) => setProposalText(e.target.value)}
                        className="w-full p-4 rounded-sm bg-[#111214] text-[#F5F4F0] border border-[#2A2D33] font-mono text-xs leading-relaxed focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={handleCopyProposal}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] cursor-pointer"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-[#1F6E4A]" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Скопировано' : 'Копировать КП'}
                        </button>
                        <button
                          onClick={() =>
                            downloadTextFile(
                              `KP_${selectedEnterprise?.id ?? selectedPartner?.id ?? 'nexora'}.txt`,
                              proposalText
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-[#C84B1D]" />
                          Скачать КП (.txt)
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#EAE8E1] flex items-center justify-end gap-3">
                  {selectedEnterprise && (
                    <button
                      onClick={() => {
                        addEnterpriseToCrm(selectedEnterprise.id);
                        setSelectedEnterprise(null);
                        setProposalText(null);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white text-xs font-semibold cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {selectedEnterprise.addedToCrmDealId ? 'Уже в CRM' : 'Добавить предприятие в CRM'}
                    </button>
                  )}
                  {selectedPartner && (
                    <button
                      onClick={() => {
                        addPartnerToCrm(selectedPartner.id);
                        setSelectedPartner(null);
                        setProposalText(null);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {selectedPartner.addedToCrmDealId ? 'Уже в воронке' : 'Добавить партнёра в CRM'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
