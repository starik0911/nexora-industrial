import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { PARTNER_CATEGORIES, type PartnerCategory, type PipelineType } from '../types';

interface LeadModalProps {
  open: boolean;
  onClose: () => void;
  defaultPipeline?: PipelineType;
  defaultSubject?: string;
  defaultSummary?: string;
  defaultEstimatedAmount?: number;
}

export const LeadModal: React.FC<LeadModalProps> = ({
  open,
  onClose,
  defaultPipeline = 'sales',
  defaultSubject = 'Запросить техническое решение',
  defaultSummary = '',
  defaultEstimatedAmount,
}) => {
  const { addDeal, pushToast, language } = useApp();
  const navigate = useNavigate();

  const [pipeline, setPipeline] = useState<PipelineType>(defaultPipeline);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('');
  const [industry, setIndustry] = useState('Промышленная очистка воды');
  const [partnerCategory, setPartnerCategory] = useState<PartnerCategory>('Инжиниринговые компании');
  const [summary, setSummary] = useState(defaultSummary);
  const [submittedDealId, setSubmittedDealId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPipeline(defaultPipeline);
      setSummary(defaultSummary);
      setSubmittedDealId(null);
    }
  }, [open, defaultPipeline, defaultSummary]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim()) return;

    const deal = addDeal({
      pipeline,
      companyName,
      contactName,
      contactRole: contactRole || (pipeline === 'investors' ? 'Инвестор' : 'Представитель'),
      phone,
      email,
      region: region || 'Россия (уточняется)',
      industry: pipeline === 'partners' ? partnerCategory : industry,
      partnerCategory: pipeline === 'partners' ? partnerCategory : undefined,
      amount:
        defaultEstimatedAmount ??
        (pipeline === 'investors' ? 75000000 : pipeline === 'partners' ? 40000000 : 30000000),
      source: `Корпоративный сайт (${defaultSubject})`,
      summary: summary || `Заявка с сайта: ${defaultSubject}`,
      isDemo: false,
    });

    setSubmittedDealId(deal.id);
    pushToast({
      title: language === 'en' ? 'Request sent to CRM' : 'Заявка передана в CRM',
      description: `${deal.companyName} → ${
        pipeline === 'sales'
          ? 'Покупатели оборудования'
          : pipeline === 'partners'
          ? 'Коммерческие партнёры'
          : 'Инвесторы'
      }`,
      actionLabel: language === 'en' ? 'Open CRM' : 'Открыть в CRM',
      actionPath: `/platform/crm?pipeline=${pipeline}`,
      variant: 'success',
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111214]/65 backdrop-blur-[2px]"
          />

          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative z-10 bg-white border border-[#D8D5CE] rounded-sm max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D8D5CE] bg-[#F5F4F0]">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
                  NEXORA INDUSTRIAL · CRM SYNC
                </div>
                <h3 className="text-lg font-bold text-[#111214] mt-0.5">{defaultSubject}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-[#57554E] hover:text-[#111214] hover:bg-[#E7E4DC] rounded-sm transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedDealId ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 rounded-sm bg-[#1F6E4A]/10 border border-[#1F6E4A]/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 text-[#1F6E4A]" />
                </div>
                <h4 className="text-xl font-bold text-[#111214]">
                  {language === 'en' ? 'Application registered in CRM' : 'Заявка зарегистрирована в CRM'}
                </h4>
                <p className="text-sm text-[#57554E] mt-2 max-w-md mx-auto">
                  {language === 'en'
                    ? 'The card has been created on the first stage of the selected pipeline.'
                    : 'Карточка компании создана на первом этапе выбранной воронки и доступна команде продаж.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      onClose();
                      navigate(`/platform/crm?pipeline=${pipeline}`);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {language === 'en' ? 'View in CRM' : 'Перейти к заявке в CRM'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-sm border border-[#D8D5CE] text-[#57554E] hover:text-[#111214] text-sm transition-colors cursor-pointer"
                  >
                    {language === 'en' ? 'Close' : 'Закрыть'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE]">
                  {(
                    [
                      { id: 'sales', label: 'Предприятие' },
                      { id: 'partners', label: 'Партнёр' },
                      { id: 'investors', label: 'Инвестор' },
                    ] as { id: PipelineType; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPipeline(tab.id)}
                      className={`relative py-2 px-3 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                        pipeline === tab.id ? 'text-white' : 'text-[#57554E] hover:text-[#111214]'
                      }`}
                    >
                      {pipeline === tab.id && (
                        <motion.span
                          layoutId="lead-modal-pipeline"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          className="absolute inset-0 bg-[#111214] rounded-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Организация / Фонд *
                    </label>
                    <input
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="ООО «ПромВодРесурс»"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Контактное лицо *
                    </label>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Иван Петрович Смирнов"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Должность
                    </label>
                    <input
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      placeholder="Главный инженер"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Регион
                    </label>
                    <input
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="Свердловская область"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Телефон *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+7 (999) 000-00-00"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Корпоративный Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="info@company.ru"
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                </div>

                {pipeline === 'partners' ? (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Категория партнёра
                    </label>
                    <select
                      value={partnerCategory}
                      onChange={(e) => setPartnerCategory(e.target.value as PartnerCategory)}
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] focus:outline-none focus:border-[#111214]"
                    >
                      {PARTNER_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                      Отрасль / Направление
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] focus:outline-none focus:border-[#111214]"
                    >
                      <option>Промышленная очистка воды</option>
                      <option>Агропромышленный комплекс</option>
                      <option>Горнодобывающая отрасль (шахтные воды)</option>
                      <option>ЖКХ и локальные очистные</option>
                      <option>Химическая промышленность</option>
                      <option>Металлургия</option>
                      <option>Пищевая промышленность</option>
                      <option>Промышленные инвестиции</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-1">
                    Описание задачи / суточный объём стоков
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Опишите задачу, суточный объём стоков или формат сотрудничества..."
                    className="w-full px-3 py-2 rounded-sm bg-white border border-[#D8D5CE] text-sm text-[#111214] placeholder:text-[#9A968C] focus:outline-none focus:border-[#111214] resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE8E1]">
                  <span className="text-[11px] font-mono text-[#6E6B62]">
                    Воронка: {pipeline === 'sales' ? 'Продажи' : pipeline === 'partners' ? 'Партнёры' : 'Инвесторы'}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Отправить в CRM
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
