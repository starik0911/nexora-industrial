import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { AnimatePresence, motion } from 'motion/react';
import {
  Factory,
  Sprout,
  Mountain,
  Building2,
  FileText,
  ArrowRight,
  ArrowUpRight,
  Globe,
  Check,
  Phone,
  Mail,
  MapPin,
  Lock,
  Menu,
  X,
  Send,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { LeadModal } from '../components/LeadModal';
import { RoiCalculator } from '../components/RoiCalculator';
import type { PipelineType } from '../types';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const CorporateSite: React.FC = () => {
  const { language, setLanguage, addDeal, pushToast } = useApp();
  const isEn = language === 'en';

  const pageRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeVertical, setActiveVertical] = useState<'industrial' | 'agro' | 'mining' | 'local'>('industrial');

  const [modalState, setModalState] = useState<{
    open: boolean;
    pipeline: PipelineType;
    subject: string;
    summary: string;
    amount?: number;
  }>({
    open: false,
    pipeline: 'sales',
    subject: 'Запросить техническое решение',
    summary: '',
  });

  const [contactPipeline, setContactPipeline] = useState<PipelineType>('sales');
  const [contactCompany, setContactCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  // GSAP SplitText + ScrollTrigger choreography (respects prefers-reduced-motion)
  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (heroTitleRef.current) {
          const split = SplitText.create(heroTitleRef.current, {
            type: 'lines,words',
            mask: 'lines',
          });
          gsap.from(split.words, {
            yPercent: 105,
            opacity: 0,
            duration: 0.85,
            stagger: 0.032,
            ease: 'power4.out',
          });
        }

        gsap.from('.js-hero-meta', {
          y: 18,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.25,
          ease: 'power3.out',
        });

        gsap.utils.toArray<HTMLElement>('.js-reveal-group').forEach((group) => {
          const items = group.querySelectorAll('.js-reveal-item');
          if (!items.length) return;
          gsap.from(items, {
            y: 26,
            opacity: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true,
            },
          });
        });
      });
    }, pageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [language]);

  const openLeadModal = (
    pipeline: PipelineType,
    subject: string,
    summary = '',
    amount?: number
  ) => {
    setModalState({ open: true, pipeline, subject, summary, amount });
  };

  const handleInlineContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactCompany.trim() || !contactName.trim()) return;
    const deal = addDeal({
      pipeline: contactPipeline,
      companyName: contactCompany,
      contactName,
      phone: contactPhone,
      email: contactEmail,
      source: 'Корпоративный сайт (форма контактов)',
      summary: contactMessage || 'Запрос обратной связи с главной страницы',
      isDemo: false,
    });
    setContactCompany('');
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setContactMessage('');
    pushToast({
      title: isEn ? 'Application sent to CRM' : 'Заявка отправлена в CRM',
      description: `${deal.companyName} добавлена в воронку «${
        contactPipeline === 'sales'
          ? 'Продажи'
          : contactPipeline === 'partners'
          ? 'Партнёры'
          : 'Инвесторы'
      }»`,
      actionLabel: isEn ? 'Open CRM' : 'Открыть в CRM',
      actionPath: `/platform/crm?pipeline=${contactPipeline}`,
      variant: 'success',
    });
  };

  const verticals = {
    industrial: {
      code: 'SEC-01',
      icon: Factory,
      titleRu: 'Промышленная очистка воды',
      titleEn: 'Industrial Wastewater Treatment',
      descRu:
        'Интенсификация очистки технологических и оборотных стоков металлургических, химических, машиностроительных и пищевых производств.',
      descEn:
        'Intensified treatment of process and recirculating wastewater for metallurgy, chemical, machinery, and food processing plants.',
      bulletsRu: [
        'Снижение взвешенных веществ, органики и ионов тяжёлых металлов (подтверждается на пробах)',
        'Компактное модульное исполнение для интеграции в действующие цеха',
        'Потенциал сокращения реагентной нагрузки и объёма шлама',
      ],
      bulletsEn: [
        'Reduction of suspended solids, organics, and heavy metal ions (verified via lab sampling)',
        'Compact modular skid design for retrofit into existing plant facilities',
        'Potential reduction in chemical reagent consumption and sludge volume',
      ],
    },
    agro: {
      code: 'SEC-02',
      icon: Sprout,
      titleRu: 'Сельскохозяйственные отходы',
      titleEn: 'Agricultural Waste Processing',
      descRu:
        'Решения для животноводческих комплексов, птицефабрик и агрохолдингов: переработка органических стоков и обеззараживание.',
      descEn:
        'Solutions for livestock complexes, poultry farms, and agro-holdings: organic wastewater processing and disinfection.',
      bulletsRu: [
        'Интенсификация обработки стоков с высокой органической нагрузкой',
        'Снижение экологических рисков и запахов на площадках хранения',
        'Подготовка технической воды для повторного хозяйственного использования',
      ],
      bulletsEn: [
        'Intensified processing of high-organic-load agricultural effluent',
        'Mitigation of environmental compliance risks and odor emissions',
        'Technical water preparation for secondary agricultural reuse',
      ],
    },
    mining: {
      code: 'SEC-03',
      icon: Mountain,
      titleRu: 'Шахтные и карьерные воды',
      titleEn: 'Mining & Quarry Water',
      descRu:
        'Модульные станции для горнодобывающих предприятий и ГОК: работа с минерализованными и кислыми шахтными водами.',
      descEn:
        'Modular stations for mining enterprises and ore processing plants handling mineralized and acidic mine water.',
      bulletsRu: [
        'Контейнерное исполнение для удалённых промплощадок и сложных климатических зон',
        'Нейтрализация и ускоренное разделение твёрдой фазы',
        'Соответствие требованиям оборотного водоснабжения предприятия',
      ],
      bulletsEn: [
        'Containerized deployment for remote mining sites and harsh climates',
        'Neutralization and accelerated solid-liquid separation',
        'Designed to meet industrial closed-loop water recycling standards',
      ],
    },
    local: {
      code: 'SEC-04',
      icon: Building2,
      titleRu: 'Локальные очистные сооружения (ЛОС)',
      titleEn: 'Local Treatment Facilities (LTF)',
      descRu:
        'Модернизация действующих и строительство компактных локальных очистных сооружений для индустриальных парков и муниципалитетов.',
      descEn:
        'Modernization of existing and construction of compact local treatment plants for industrial parks and municipalities.',
      bulletsRu: [
        'Встраивание модуля УАП без полной остановки действующих ЛОС',
        'Устойчивость к неравномерным и залповым сбросам',
        'Подготовка к интеграции с системой удалённого мониторинга (концепция)',
      ],
      bulletsEn: [
        'Integration of UAP modules without full shutdown of existing facilities',
        'Resilience against peak and fluctuating hydraulic loads',
        'Ready for future remote SCADA/telemetry monitoring integration',
      ],
    },
  };

  const currentVertical = verticals[activeVertical];

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F5F4F0] text-[#111214]">
      {/* Architectural Header */}
      <header className="sticky top-0 z-40 bg-[#F5F4F0]/95 backdrop-blur-sm border-b border-[#D8D5CE]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-sm bg-[#111214] text-white flex items-center justify-center font-mono text-xs font-bold">
              NX
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-[#111214]">NEXORA INDUSTRIAL</div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#6E6B62]">
                UAP Engineering
              </div>
            </div>
          </a>

          <nav className="hidden xl:flex items-center gap-6 text-xs font-medium text-[#57554E]">
            <a href="#technology" className="hover:text-[#111214] transition-colors">
              {isEn ? 'UAP Tech' : 'Технология УАП'}
            </a>
            <a href="#principle" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Process' : 'Принцип работы'}
            </a>
            <a href="#solutions" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Sectors' : 'Отрасли'}
            </a>
            <a href="#calculator" className="hover:text-[#111214] transition-colors">
              {isEn ? 'ROI Model' : 'Калькулятор'}
            </a>
            <a href="#projects" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Projects' : 'Проекты'}
            </a>
            <a href="#patents" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Patents' : 'Патенты'}
            </a>
            <a href="#investors" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Investors' : 'Инвесторам'}
            </a>
            <a href="#partners" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Partners' : 'Партнёрам'}
            </a>
            <a href="#contacts" className="hover:text-[#111214] transition-colors">
              {isEn ? 'Contacts' : 'Контакты'}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLanguage(isEn ? 'ru' : 'en')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-white border border-[#D8D5CE] text-xs font-mono font-medium text-[#111214] hover:border-[#111214] transition-colors cursor-pointer"
              title="Switch RU / EN"
            >
              <Globe className="w-3.5 h-3.5 text-[#57554E]" />
              {isEn ? 'EN' : 'RU'}
            </button>

            <Link
              to="/platform/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-white hover:bg-[#EAE8E1] border border-[#D8D5CE] text-xs font-semibold text-[#111214] transition-colors"
            >
              {isEn ? 'Platform OS' : 'Платформа CRM / B2B'}
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C84B1D]" />
            </Link>

            <button
              onClick={() =>
                openLeadModal('sales', isEn ? 'Request Technical Solution' : 'Запросить техническое решение')
              }
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              {isEn ? 'Request Solution' : 'Запросить решение'}
            </button>

            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="xl:hidden p-2 text-[#111214] cursor-pointer"
              aria-label="Menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="xl:hidden border-t border-[#D8D5CE] bg-white px-4 py-4 space-y-2 text-sm">
            {[
              ['#technology', isEn ? 'UAP Technology' : 'Технология УАП'],
              ['#principle', isEn ? 'Process' : 'Принцип работы'],
              ['#solutions', isEn ? 'Sectors' : 'Отраслевые решения'],
              ['#calculator', isEn ? 'ROI Model' : 'Калькулятор'],
              ['#projects', isEn ? 'Projects' : 'Проекты'],
              ['#patents', isEn ? 'Patents & Docs' : 'Патенты и документация'],
              ['#investors', isEn ? 'Investors' : 'Инвесторам'],
              ['#partners', isEn ? 'Partners' : 'Партнёрам'],
              ['#contacts', isEn ? 'Contacts' : 'Контакты'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-1.5 text-[#3F3E3A] hover:text-[#111214] font-medium"
              >
                {label}
              </a>
            ))}
            <div className="pt-3 border-t border-[#D8D5CE] flex flex-col gap-2">
              <Link
                to="/platform/dashboard"
                className="w-full text-center py-2.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#111214] font-semibold text-xs"
              >
                {isEn ? 'Open NEXORA Platform' : 'Открыть платформу NEXORA (CRM / B2B)'}
              </Link>
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  openLeadModal('sales', isEn ? 'Request Technical Solution' : 'Запросить техническое решение');
                }}
                className="w-full py-2.5 rounded-sm bg-[#111214] text-white font-semibold text-xs cursor-pointer"
              >
                {isEn ? 'Request Technical Solution' : 'Запросить техническое решение'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO — Swiss Editorial Grid */}
      <section id="top" className="bg-drafting-grid border-b border-[#D8D5CE]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <div className="js-hero-meta inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-widest text-[#57554E] border-b border-[#D8D5CE] pb-2 mb-6">
                <span className="w-2 h-2 bg-[#C84B1D]" />
                {isEn
                  ? 'INDUSTRIAL WATER PURIFICATION & WASTE PROCESSING · UAP'
                  : 'ПРОМЫШЛЕННАЯ ОЧИСТКА ВОДЫ И ПЕРЕРАБОТКА ОТХОДОВ · УАП'}
              </div>

              <h1
                key={language}
                ref={heroTitleRef}
                className="text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-[-0.03em] text-[#111214] leading-[1.04]"
              >
                {isEn
                  ? 'Industrial UAP Ecosystem for Water & Waste Commercialization'
                  : 'Промышленная технология УАП для очистки воды и переработки отходов'}
              </h1>

              <p className="js-hero-meta mt-6 text-base sm:text-lg text-[#4A4843] leading-relaxed max-w-2xl">
                {isEn
                  ? 'Modular engineering systems for manufacturing plants, agro-holdings, mining sites, and local treatment facilities. Built for Russia with architecture prepared for international deployment.'
                  : 'Модульные инженерные комплексы для промышленных предприятий, агрохолдингов, горнодобычи и локальных очистных сооружений. Единая цифровая экосистема коммерциализации, B2B-продаж и сопровождения.'}
              </p>

              {/* Main CTAs */}
              <div className="js-hero-meta mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() =>
                    openLeadModal('sales', isEn ? 'Request Technical Solution' : 'Запросить техническое решение')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {isEn ? 'Request Technical Solution' : 'Запросить техническое решение'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    openLeadModal('sales', isEn ? 'Get Commercial Proposal' : 'Получить коммерческое предложение')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-white hover:bg-[#EAE8E1] border border-[#111214] text-[#111214] font-semibold text-sm transition-colors cursor-pointer"
                >
                  {isEn ? 'Get Commercial Proposal' : 'Получить КП'}
                </button>
                <a
                  href="#calculator"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-sm bg-transparent hover:bg-white border border-[#D8D5CE] text-[#3F3E3A] font-semibold text-sm transition-colors"
                >
                  {isEn ? 'Calculate ROI' : 'Рассчитать эффективность'}
                </a>
              </div>

              <div className="js-hero-meta mt-5 flex flex-wrap gap-6 text-xs font-mono text-[#57554E]">
                <button
                  onClick={() => openLeadModal('partners', isEn ? 'Become a Partner' : 'Стать партнёром')}
                  className="hover:text-[#C84B1D] transition-colors cursor-pointer underline underline-offset-4"
                >
                  {isEn ? '01 / Become a Partner' : '01 / Стать партнёром'}
                </button>
                <button
                  onClick={() => openLeadModal('investors', isEn ? 'Discuss Investment' : 'Обсудить инвестиции')}
                  className="hover:text-[#1F6E4A] transition-colors cursor-pointer underline underline-offset-4"
                >
                  {isEn ? '02 / Discuss Investment' : '02 / Обсудить инвестиции'}
                </button>
              </div>
            </div>

            {/* Right Spec Index Panel (Graphite architectural module list) */}
            <div className="lg:col-span-5 js-hero-meta">
              <div className="bg-[#111214] text-[#F5F4F0] border border-[#2A2D33] rounded-sm">
                <div className="px-5 py-4 border-b border-[#2A2D33] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#9A968C]">
                      SYSTEM ARCHITECTURE · 05 MODULES
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      {isEn ? 'NEXORA Commercial Platform' : 'Цифровая экосистема NEXORA'}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 border border-[#C84B1D] text-[#E87A4E]">
                    DEMO LIVE
                  </span>
                </div>

                <div className="divide-y divide-[#23262B]">
                  {[
                    {
                      idx: '01',
                      to: '/platform/b2b',
                      title: 'B2B Intelligence',
                      sub: isEn
                        ? 'Enterprise & Partner search · AI scoring · Proposal generator'
                        : 'Поиск предприятий и партнёров · ИИ-скоринг · КП',
                    },
                    {
                      idx: '02',
                      to: '/platform/crm',
                      title: 'NEXORA CRM',
                      sub: isEn
                        ? '3 Kanban pipelines: Sales, Partners, Investors'
                        : '3 воронки Kanban: Продажи, Партнёры, Инвесторы',
                    },
                    {
                      idx: '03',
                      to: '/platform/dashboard',
                      title: isEn ? 'Executive Dashboard' : 'Кабинет руководителя',
                      sub: isEn
                        ? 'Live KPIs computed directly from CRM database'
                        : 'Живые показатели и аналитика напрямую из CRM',
                    },
                    {
                      idx: '04',
                      to: '/platform/investor',
                      title: isEn ? 'Investor Portal' : 'Кабинет инвестора',
                      sub: isEn
                        ? 'Technology thesis, IP structure, scaling roadmap'
                        : 'Технология, ИС (NDA), стратегия масштабирования',
                    },
                    {
                      idx: '05',
                      to: '/platform/monitoring',
                      title: 'Industrial Water Control',
                      sub: isEn
                        ? 'Simulated SCADA telemetry concept (read-only)'
                        : 'Концепция удалённого мониторинга (симуляция)',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#1B1D22] transition-colors group"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="text-xs font-mono text-[#8E8A80] mt-0.5">{item.idx}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white group-hover:text-[#E87A4E] transition-colors">
                            {item.title}
                          </div>
                          <div className="text-xs text-[#9A968C] truncate mt-0.5">{item.sub}</div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#6E6B62] group-hover:text-white shrink-0 transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01 · ABOUT UAP TECHNOLOGY */}
      <section id="technology" className="py-16 lg:py-24 border-b border-[#D8D5CE] js-reveal-group">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
                {isEn ? '01 / Core Engineering' : '01 / О технологии'}
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111214] mt-2">
                {isEn ? 'UAP — Process Activation Technology' : 'Технология УАП — Установка активации процессов'}
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm text-[#4A4843] leading-relaxed">
              {isEn
                ? 'An industrial physical-chemical intensification method built to accelerate wastewater treatment, precipitation, and waste breakdown inside a compact modular footprint.'
                : 'Промышленная технология интенсификации физико-химических процессов очистки сточных вод и переработки отходов для интеграции в действующие комплексы или развёртывания модульных станций.'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D8D5CE] mt-10 bg-white">
            {[
              {
                num: 'A-01',
                title: isEn ? 'Process Intensification' : 'Интенсификация реакций',
                desc: isEn
                  ? 'Accelerated oxidation, coagulation, and separation of complex industrial pollutants inside the active chamber.'
                  : 'Ускорение окисления, коагуляции и разделения сложных промышленных загрязнителей в активной рабочей зоне.',
              },
              {
                num: 'A-02',
                title: isEn ? 'Modular Industrial Skid' : 'Модульное исполнение',
                desc: isEn
                  ? 'Scalable throughput via parallel modules; minimal civil works and seamless retrofit into existing treatment plants.'
                  : 'Масштабирование производительности каскадом модулей, минимальные требования к площади и встраивание в действующие ЛОС.',
              },
              {
                num: 'A-03',
                title: isEn ? 'Verified on Client Samples' : 'Подбор по пробам заказчика',
                desc: isEn
                  ? 'Exact operating specs, energy consumption, and purification efficiency are confirmed strictly on client laboratory samples.'
                  : 'Точные рабочие характеристики, энергопотребление и степень очистки фиксируются строго по результатам лабораторных проб.',
              },
            ].map((card) => (
              <div
                key={card.num}
                className="js-reveal-item p-7 border-r border-b border-[#D8D5CE] flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-[#8E8A80]">{card.num}</div>
                  <h3 className="text-lg font-bold text-[#111214] mt-4">{card.title}</h3>
                  <p className="text-sm text-[#57554E] mt-2.5 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · PRINCIPLE OF OPERATION */}
      <section id="principle" className="py-16 lg:py-24 bg-[#ECEAE4] border-b border-[#D8D5CE] js-reveal-group">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            {isEn ? '02 / Operating Cycle' : '02 / Принцип работы'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111214] mt-2">
            {isEn ? '4-Stage Industrial Treatment Cycle' : 'Технологический цикл очистки и переработки'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-10">
            {[
              {
                step: '01',
                title: isEn ? 'Intake & Equalization' : 'Приём и усреднение',
                desc: isEn
                  ? 'Mechanical pre-filtration, flow equalization, and baseline pH / flow monitoring.'
                  : 'Механическая предочистка, усреднение потока и контроль базовых параметров (pH, расход).',
              },
              {
                step: '02',
                title: isEn ? 'UAP Activation Chamber' : 'Камера активации УАП',
                desc: isEn
                  ? 'Intensive physical-chemical treatment breaks emulsions, organics, and accelerates precipitation.'
                  : 'Интенсивная обработка потока: разрушение стойких соединений, окисление и активация осаждения.',
              },
              {
                step: '03',
                title: isEn ? 'Phase Separation' : 'Разделение фаз и доочистка',
                desc: isEn
                  ? 'Clarification, sludge dewatering, and polishing filtration to discharge or reuse standards.'
                  : 'Отделение твёрдой фазы и шлама, финишная доочистка до норм сброса или оборотной воды.',
              },
              {
                step: '04',
                title: isEn ? 'Quality Control & Telemetry' : 'Контроль и телеметрия',
                desc: isEn
                  ? 'Output water verification with architecture ready for Industrial Water Control monitoring.'
                  : 'Контроль параметров воды на выходе с возможностью интеграции с платформой мониторинга.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="js-reveal-item bg-white border border-[#D8D5CE] p-6 rounded-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-[#EAE8E1]">
                    <span className="text-xs font-mono text-[#8E8A80]">STAGE</span>
                    <span className="text-xl font-mono font-bold text-[#111214]">{s.step}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#111214] mt-4">{s.title}</h3>
                  <p className="text-xs text-[#57554E] mt-2 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · INDUSTRY SOLUTIONS (Motion layoutId Tabs + AnimatePresence) */}
      <section id="solutions" className="py-16 lg:py-24 border-b border-[#D8D5CE]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            {isEn ? '03 / Industry Verticals' : '03 / Отраслевые решения'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111214] mt-2">
            {isEn ? 'Configurations by Industrial Sector' : 'Применение технологии по отраслям'}
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-8">
            {(
              [
                ['industrial', isEn ? 'Industrial Water' : 'Промышленная очистка воды', Factory],
                ['agro', isEn ? 'Agricultural Waste' : 'Сельскохозяйственные отходы', Sprout],
                ['mining', isEn ? 'Mining Water' : 'Шахтные воды', Mountain],
                ['local', isEn ? 'Local Treatment (LTF)' : 'Локальные очистные (ЛОС)', Building2],
              ] as const
            ).map(([key, label, Icon]) => {
              const isActive = activeVertical === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveVertical(key)}
                  className={`relative flex items-center gap-3 p-4 rounded-sm border text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#111214] text-white'
                      : 'bg-white border-[#D8D5CE] text-[#3F3E3A] hover:border-[#111214]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="vertical-active-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 bg-[#111214] rounded-sm"
                    />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 relative z-10 ${isActive ? 'text-[#E87A4E]' : 'text-[#6E6B62]'}`} />
                  <span className="text-xs sm:text-sm font-semibold relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeVertical}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="mt-4 bg-white border border-[#D8D5CE] rounded-sm grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-7 p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-[#D8D5CE]">
                <div className="text-xs font-mono text-[#C84B1D]">{currentVertical.code}</div>
                <h3 className="text-2xl font-bold text-[#111214] mt-1">
                  {isEn ? currentVertical.titleEn : currentVertical.titleRu}
                </h3>
                <p className="text-sm text-[#4A4843] mt-3 leading-relaxed">
                  {isEn ? currentVertical.descEn : currentVertical.descRu}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {(isEn ? currentVertical.bulletsEn : currentVertical.bulletsRu).map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-[#3F3E3A]">
                      <Check className="w-4 h-4 text-[#1F6E4A] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-5 p-6 lg:p-8 bg-[#F5F4F0]/60 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E6B62]">
                    {isEn ? 'Engineering Assessment' : 'Инженерный подбор'}
                  </div>
                  <div className="text-lg font-bold text-[#111214] mt-2">
                    {isEn ? 'Need a configuration for your plant?' : 'Нужен подбор установки под ваш объект?'}
                  </div>
                  <p className="text-xs text-[#57554E] mt-2 leading-relaxed">
                    {isEn
                      ? 'Submit your wastewater profile. The request routes directly into NEXORA CRM.'
                      : 'Оставьте заявку — карточка предприятия автоматически создастся в CRM, и технолог направит опросный лист.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    openLeadModal(
                      'sales',
                      isEn ? 'Request Technical Solution' : 'Запросить техническое решение',
                      `Направление: ${currentVertical.titleRu}`
                    )
                  }
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {isEn ? 'Request Sector Solution' : 'Запросить решение по отрасли'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 04 · ADVANTAGES + ROI CALCULATOR */}
      <section id="calculator" className="py-16 lg:py-24 bg-[#ECEAE4] border-b border-[#D8D5CE]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D8D5CE] bg-white">
            {[
              {
                k: '01',
                title: isEn ? 'Compact Footprint' : 'Компактность площадки',
                desc: isEn
                  ? 'Modular layout reduces civil construction needs compared to classical settling basins.'
                  : 'Меньшие требования к площади по сравнению с классическими отстойными сооружениями.',
              },
              {
                k: '02',
                title: isEn ? 'Reagent Optimization' : 'Оптимизация реагентов',
                desc: isEn
                  ? 'Physical-chemical activation aims to cut reagent dosing (verified on lab samples).'
                  : 'Потенциал сокращения расхода химических реагентов и объёма шлама (на пробах).',
              },
              {
                k: '03',
                title: isEn ? 'Modular Delivery' : 'Быстрое развёртывание',
                desc: isEn
                  ? 'Containerized or skid-mounted delivery simplifies installation and commissioning.'
                  : 'Блочно-модульная поставка упрощает шеф-монтаж и интеграцию в существующие линии.',
              },
              {
                k: '04',
                title: isEn ? 'Digital Readiness' : 'Готовность к телеметрии',
                desc: isEn
                  ? 'Architecture prepared for remote telemetry, pH/flow tracking, and maintenance logs.'
                  : 'Архитектура готова к подключению датчиков и платформы Industrial Water Control.',
              },
            ].map((adv) => (
              <div key={adv.k} className="p-5 border-r border-b border-[#D8D5CE]">
                <div className="text-[11px] font-mono text-[#C84B1D]">{adv.k}</div>
                <h3 className="text-sm font-bold text-[#111214] mt-2">{adv.title}</h3>
                <p className="text-xs text-[#57554E] mt-1.5 leading-relaxed">{adv.desc}</p>
              </div>
            ))}
          </div>

          <RoiCalculator
            lang={language}
            onRequestQuote={(summary, budget) =>
              openLeadModal(
                'sales',
                isEn ? 'Commercial Proposal from Calculator' : 'КП по расчёту калькулятора',
                summary,
                budget
              )
            }
          />
        </div>
      </section>

      {/* 05 · PROJECTS & 06 · PATENTS (Honest, Zero Invented Data) */}
      <section id="projects" className="py-16 lg:py-24 border-b border-[#D8D5CE] js-reveal-group">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
                  {isEn ? '05 / Reference Structure' : '05 / Реализованные проекты'}
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-[#111214] mt-2">
                  {isEn ? 'Pilot & Industrial Deployments' : 'Кейсы и опытно-промышленные внедрения'}
                </h2>
              </div>
              <span className="text-xs font-mono px-3 py-1 bg-white border border-[#D8D5CE] text-[#57554E]">
                {isEn
                  ? 'Demo placeholders · Verified metrics loaded from developer records'
                  : 'Демо-шаблоны · реальные протоколы заполняются из документов разработчика'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                {
                  tag: isEn ? 'Metallurgy · Demo Slot' : 'Металлургия · Демо-шаблон',
                  title: isEn ? 'Industrial Wastewater Pilot Line' : 'Модернизация узла очистки стоков',
                  region: 'Уральский ФО',
                  status: isEn ? 'Metrics pending lab protocol upload' : 'Показатели уточняются по протоколу испытаний',
                },
                {
                  tag: isEn ? 'Agro-Holding · Demo Slot' : 'АПК · Демо-шаблон',
                  title: isEn ? 'Organic Waste Processing Complex' : 'Переработка органических стоков агрокомплекса',
                  region: 'Центральный ФО',
                  status: isEn ? 'Metrics pending lab protocol upload' : 'Показатели уточняются по протоколу испытаний',
                },
                {
                  tag: isEn ? 'Mining / LTF · Demo Slot' : 'Шахтные воды / ЛОС · Демо-шаблон',
                  title: isEn ? 'Modular Mine Water Unit' : 'Модульная станция очистки шахтных вод',
                  region: 'Сибирский ФО',
                  status: isEn ? 'Metrics pending lab protocol upload' : 'Показатели уточняются по протоколу испытаний',
                },
              ].map((p) => (
                <div key={p.title} className="js-reveal-item p-6 bg-white border border-[#D8D5CE] rounded-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-[#F5F4F0] border border-[#D8D5CE] text-[#6E6B62]">
                      {p.tag}
                    </span>
                    <h3 className="text-lg font-bold text-[#111214] mt-3">{p.title}</h3>
                    <div className="text-xs font-mono text-[#6E6B62] mt-1">{p.region}</div>
                  </div>
                  <p className="text-xs text-[#8E8A80] mt-5 pt-4 border-t border-[#EAE8E1]">{p.status}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="patents">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
              {isEn ? '06 / IP & Documentation' : '06 / Патенты и документация'}
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[#111214] mt-2">
              {isEn ? 'Intellectual Property & Engineering Records' : 'Интеллектуальная собственность и документация'}
            </h2>
            <p className="text-sm text-[#57554E] mt-2 max-w-2xl">
              {isEn
                ? 'Official patent numbers and laboratory protocols are provided exclusively from verified developer documents under NDA.'
                : 'Официальные номера патентов, протоколы испытаний и сертификаты размещаются исключительно по оригиналам документов разработчика (предоставляются по запросу / NDA).'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D8D5CE] bg-white mt-6">
              {[
                {
                  title: isEn ? 'Patent Portfolio (UAP)' : 'Патентная база УАП',
                  code: isEn ? 'Number TBD · NDA' : 'Номер уточняется · NDA',
                  desc: isEn ? 'Core process & chamber design IP' : 'Реестр патентов на способ и устройство (оригиналы по запросу)',
                },
                {
                  title: isEn ? 'Laboratory Protocols' : 'Протоколы испытаний',
                  code: isEn ? 'Verified Docs Slot' : 'Ожидает загрузки',
                  desc: isEn ? 'Accredited lab water analysis results' : 'Результаты аккредитованных лабораторий по стокам',
                },
                {
                  title: isEn ? 'Technical Specifications' : 'ТУ и опросные листы',
                  code: isEn ? 'Engineering Package' : 'Инженерный пакет',
                  desc: isEn ? 'Specs, dimensions & site requirements' : 'Опросные листы, габаритные схемы и требования к площадке',
                },
                {
                  title: isEn ? 'Certifications' : 'Сертификация и экология',
                  code: isEn ? 'RF / EAEU Standards' : 'Стандарты РФ / ЕАЭС',
                  desc: isEn ? 'Industrial safety & environmental norms' : 'Соответствие нормативам промышленной безопасности',
                },
              ].map((doc) => (
                <div key={doc.title} className="js-reveal-item p-5 border-r border-b border-[#D8D5CE]">
                  <div className="flex items-center justify-between gap-2">
                    <FileText className="w-4 h-4 text-[#111214]" />
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-[#F5F4F0] text-[#57554E]">
                      <Lock className="w-3 h-3 text-[#C84B1D]" />
                      {doc.code}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#111214] mt-4">{doc.title}</h3>
                  <p className="text-xs text-[#57554E] mt-1.5 leading-relaxed">{doc.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INVESTORS & PARTNERS */}
      <section className="py-16 lg:py-24 bg-[#111214] text-[#F5F4F0] border-b border-[#2A2D33]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div id="investors" className="p-8 bg-[#181A1E] border border-[#2A2D33] rounded-sm flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#4ADE80]">
                {isEn ? 'FOR INVESTORS' : 'ИНВЕСТОРАМ'}
              </div>
              <h3 className="text-2xl font-bold text-white mt-2">
                {isEn ? 'Scalable Industrial Cleantech Commercialization' : 'Масштабирование промышленной технологии УАП'}
              </h3>
              <p className="text-sm text-[#A5A29B] mt-3 leading-relaxed">
                {isEn
                  ? 'Dedicated Investor Portal featuring market thesis, scaling roadmap, IP structure, and preliminary financial model.'
                  : 'Отдельный инвесторский кабинет: описание технологии, целевой рынок РФ и экспорта, стратегия масштабирования, структура ИС и запрос на переговоры.'}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/platform/investor"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-white hover:bg-[#EAE8E1] text-[#111214] font-semibold text-sm transition-colors"
              >
                {isEn ? 'Open Investor Portal' : 'Открыть кабинет инвестора'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => openLeadModal('investors', isEn ? 'Discuss Investment' : 'Обсудить инвестиции')}
                className="px-4 py-2.5 rounded-sm border border-[#3A3D45] hover:border-white text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {isEn ? 'Request Negotiation' : 'Запросить переговоры'}
              </button>
            </div>
          </div>

          <div id="partners" className="p-8 bg-[#181A1E] border border-[#2A2D33] rounded-sm flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#E87A4E]">
                {isEn ? 'FOR COMMERCIAL & EPC PARTNERS' : 'ПАРТНЁРАМ'}
              </div>
              <h3 className="text-2xl font-bold text-white mt-2">
                {isEn ? 'Partner Network Across Russia & Export Markets' : 'Партнёрская сеть: EPC, НИИ, дилеры, СМР'}
              </h3>
              <p className="text-sm text-[#A5A29B] mt-3 leading-relaxed">
                {isEn
                  ? 'We work with engineering firms, design institutes, equipment manufacturers, environmental consultants, contractors, and international distributors.'
                  : 'Приглашаем инжиниринговые компании, проектные институты, производителей оборудования, экологических консультантов, подрядчиков СМР и зарубежных дистрибьюторов.'}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => openLeadModal('partners', isEn ? 'Become a Partner' : 'Стать партнёром')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {isEn ? 'Apply as Partner' : 'Стать партнёром'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/platform/b2b?mode=partners"
                className="px-4 py-2.5 rounded-sm border border-[#3A3D45] hover:border-white text-white font-semibold text-sm transition-colors"
              >
                {isEn ? 'Partner Discovery Module' : 'Модуль поиска партнёров'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACTS + EMBEDDED CRM FORM */}
      <section id="contacts" className="py-16 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
              {isEn ? '07 / Direct Contact' : '07 / Контакты'}
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[#111214]">
              {isEn ? 'Start Technical or Commercial Dialogue' : 'Связаться с командой NEXORA INDUSTRIAL'}
            </h2>
            <p className="text-sm text-[#57554E] leading-relaxed">
              {isEn
                ? 'Every inquiry submitted on this site is routed automatically into the corresponding NEXORA CRM pipeline.'
                : 'Любая заявка с сайта автоматически попадает в нужную воронку CRM (Покупатели оборудования, Партнёры или Инвесторы) и сразу обновляет кабинет руководителя.'}
            </p>
            <div className="space-y-3 pt-2 text-sm text-[#3F3E3A] font-mono">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#C84B1D]" />
                <span>Россия · Москва / Региональные промплощадки</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C84B1D]" />
                <span>+7 (495) 000-00-00 (демо)</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C84B1D]" />
                <span>industrial@nexora-demo.example.ru</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleInlineContactSubmit}
              className="p-6 sm:p-8 rounded-sm bg-white border border-[#D8D5CE] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE8E1]">
                <h3 className="text-base font-bold text-[#111214]">
                  {isEn ? 'Direct Application Form → CRM' : 'Форма заявки с прямой передачей в CRM'}
                </h3>
                <span className="text-[11px] font-mono text-[#1F6E4A]">● CRM AUTO-SYNC</span>
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                {(
                  [
                    ['sales', isEn ? 'Enterprise' : 'Предприятие'],
                    ['partners', isEn ? 'Partner' : 'Партнёр'],
                    ['investors', isEn ? 'Investor' : 'Инвестор'],
                  ] as [PipelineType, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setContactPipeline(id)}
                    className={`py-2 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                      contactPipeline === id
                        ? 'bg-[#111214] text-white'
                        : 'text-[#57554E] hover:text-[#111214]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  value={contactCompany}
                  onChange={(e) => setContactCompany(e.target.value)}
                  placeholder={isEn ? 'Company / Organization *' : 'Название предприятия / фонда *'}
                  className="px-3.5 py-2.5 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
                />
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={isEn ? 'Contact Person *' : 'Контактное лицо *'}
                  className="px-3.5 py-2.5 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
                />
                <input
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={isEn ? 'Phone *' : 'Телефон *'}
                  className="px-3.5 py-2.5 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
                />
                <input
                  required
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email *"
                  className="px-3.5 py-2.5 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
                />
              </div>

              <textarea
                rows={3}
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder={
                  isEn
                    ? 'Describe wastewater volume, sector, or partnership proposal...'
                    : 'Опишите задачу, тип стоков, объём или формат сотрудничества...'
                }
                className="w-full px-3.5 py-2.5 rounded-sm bg-[#F5F4F0]/50 border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214] resize-none"
              />

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {isEn ? 'Submit Application to CRM' : 'Отправить заявку в CRM'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#D8D5CE] bg-[#ECEAE4] py-8">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#57554E]">
          <div>© 2026 NEXORA INDUSTRIAL · Демонстрационная экосистема УАП</div>
          <div className="flex flex-wrap gap-5">
            <Link to="/platform/dashboard" className="hover:text-[#111214]">
              Кабинет руководителя
            </Link>
            <Link to="/platform/b2b" className="hover:text-[#111214]">
              B2B Intelligence
            </Link>
            <Link to="/platform/crm" className="hover:text-[#111214]">
              CRM
            </Link>
            <Link to="/platform/investor" className="hover:text-[#111214]">
              Инвесторам
            </Link>
            <Link to="/platform/monitoring" className="hover:text-[#111214]">
              Water Control
            </Link>
          </div>
        </div>
      </footer>

      <LeadModal
        open={modalState.open}
        onClose={() => setModalState((s) => ({ ...s, open: false }))}
        defaultPipeline={modalState.pipeline}
        defaultSubject={modalState.subject}
        defaultSummary={modalState.summary}
        defaultEstimatedAmount={modalState.amount}
      />
    </div>
  );
};
