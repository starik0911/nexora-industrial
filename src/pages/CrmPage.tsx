import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Plus,
  Search,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckSquare,
  Square,
  MessageSquare,
  FileText,
  X,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  PIPELINE_META,
  PIPELINE_STAGES,
  type Deal,
  type DealStage,
  type PipelineType,
} from '../types';
import { formatRub, formatRubFull } from '../utils/format';

export const CrmPage: React.FC = () => {
  const {
    deals,
    addDeal,
    moveDealStage,
    updateDealAmount,
    addDealComment,
    addDealTask,
    toggleDealTask,
    addDealDocument,
    pushToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const paramPipeline = searchParams.get('pipeline');
  const activePipeline: PipelineType =
    paramPipeline === 'partners' || paramPipeline === 'investors' ? paramPipeline : 'sales';

  const setActivePipeline = (p: PipelineType) => setSearchParams({ pipeline: p });

  const [search, setSearch] = useState('');
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRegion, setNewRegion] = useState('');
  const [newIndustry, setNewIndustry] = useState('Промышленность');
  const [newAmount, setNewAmount] = useState('25000000');
  const [newSummary, setNewSummary] = useState('');

  const [commentText, setCommentText] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState(new Date().toISOString().slice(0, 10));
  const [docName, setDocName] = useState('');
  const docType = 'КП / Техническое предложение';

  const stages = PIPELINE_STAGES[activePipeline];

  const pipelineDeals = useMemo(() => {
    return deals.filter((d) => {
      if (d.pipeline !== activePipeline) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return `${d.companyName} ${d.contactName} ${d.region} ${d.industry} ${d.source}`
        .toLowerCase()
        .includes(q);
    });
  }, [deals, activePipeline, search]);

  const selectedDeal: Deal | null = useMemo(
    () => deals.find((d) => d.id === selectedDealId) ?? null,
    [deals, selectedDealId]
  );

  const pipelineCounts = useMemo(
    () => ({
      sales: deals.filter((d) => d.pipeline === 'sales').length,
      partners: deals.filter((d) => d.pipeline === 'partners').length,
      investors: deals.filter((d) => d.pipeline === 'investors').length,
    }),
    [deals]
  );

  const totalPipelineAmount = useMemo(
    () => pipelineDeals.reduce((sum, d) => sum + d.amount, 0),
    [pipelineDeals]
  );

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim()) return;
    const created = addDeal({
      pipeline: activePipeline,
      companyName: newCompany,
      contactName: newContact || 'Контакт не указан',
      phone: newPhone,
      email: newEmail,
      region: newRegion || 'Россия',
      industry: newIndustry,
      amount: Number(newAmount) || 0,
      source: 'Ручное добавление (CRM)',
      summary: newSummary || 'Создано вручную в CRM',
      isDemo: false,
    });
    setCreateOpen(false);
    setNewCompany('');
    setNewContact('');
    setNewPhone('');
    setNewEmail('');
    setNewRegion('');
    setNewSummary('');
    setSelectedDealId(created.id);
    pushToast({
      title: 'Карточка создана в CRM',
      description: `${created.companyName} → этап «${created.stage}»`,
      variant: 'success',
    });
  };

  const handleDropOnStage = (stage: DealStage) => {
    if (draggedDealId) {
      moveDealStage(draggedDealId, stage);
      setDraggedDealId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D8D5CE]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#C84B1D]">
            NEXORA CRM · ЕДИНАЯ СИСТЕМА СДЕЛОК
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] mt-1">
            Управление воронками продаж, партнёров и инвесторов
          </h1>
          <p className="text-sm text-[#57554E] mt-1">
            Перетаскивайте карточки между этапами или открывайте карточку для ведения задач, комментариев и документов.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#111214] hover:bg-[#2A2C30] text-white font-semibold text-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Добавить карточку
        </button>
      </div>

      {/* 3 Pipeline Tabs with Motion layoutId */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['sales', 'partners', 'investors'] as PipelineType[]).map((p) => {
          const meta = PIPELINE_META[p];
          const active = activePipeline === p;
          return (
            <button
              key={p}
              onClick={() => setActivePipeline(p)}
              className={`relative p-4 rounded-sm border text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#111214] text-white'
                  : 'bg-white border-[#D8D5CE] text-[#3F3E3A] hover:border-[#111214]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="crm-pipeline-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 35 }}
                  className="absolute inset-0 bg-[#111214] rounded-sm"
                />
              )}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-sm font-bold">{meta.label}</span>
                <span
                  className={`text-xs font-mono px-2 py-0.5 rounded-sm ${
                    active ? 'bg-[#24262B] text-[#E87A4E]' : 'bg-[#F5F4F0] text-[#111214]'
                  }`}
                >
                  {pipelineCounts[p]}
                </span>
              </div>
              <div className={`relative z-10 text-xs mt-1 line-clamp-1 ${active ? 'text-[#A5A29B]' : 'text-[#6E6B62]'}`}>
                {meta.description}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-sm bg-white border border-[#D8D5CE]">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[#8E8A80] absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по компании, контакту, региону, источнику..."
            className="w-full pl-9 pr-3 py-2 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-xs text-[#111214] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#111214]"
          />
        </div>
        <div className="flex items-center gap-5 text-xs">
          <span className="text-[#57554E]">
            Карточек: <strong className="text-[#111214] font-mono">{pipelineDeals.length}</strong>
          </span>
          <span className="text-[#57554E]">
            Потенциал воронки:{' '}
            <strong className="text-[#1F6E4A] font-mono">{formatRub(totalPipelineAmount)}</strong>
          </span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4" data-lenis-prevent-horizontal>
        <div className="flex gap-3 min-w-max">
          {stages.map((stage) => {
            const stageDeals = pipelineDeals.filter((d) => d.stage === stage);
            const stageSum = stageDeals.reduce((sum, d) => sum + d.amount, 0);

            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnStage(stage)}
                className="w-72 shrink-0 rounded-sm bg-[#ECEAE4] border border-[#D8D5CE] flex flex-col max-h-[68vh]"
              >
                <div className="p-3.5 border-b border-[#D8D5CE] bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#111214] truncate">{stage}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#111214]">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#6E6B62] mt-1">
                    {stageSum > 0 ? formatRub(stageSum) : '0 ₽'}
                  </div>
                </div>

                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1" data-lenis-prevent>
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      draggable
                      onDragStart={() => setDraggedDealId(deal.id)}
                      onClick={() => setSelectedDealId(deal.id)}
                      className="p-3.5 rounded-sm bg-white hover:border-[#111214] border border-[#D8D5CE] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold text-[#111214] group-hover:text-[#C84B1D] transition-colors leading-snug">
                          {deal.companyName}
                        </div>
                        {deal.isDemo && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-[#6E6B62] shrink-0">
                            ДЕМО
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-[#57554E] mt-1.5 truncate">
                        {deal.contactName} · {deal.region}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px]">
                        <span className="font-mono font-bold text-[#1F6E4A]">
                          {formatRub(deal.amount)}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#F5F4F0] text-[#57554E] truncate max-w-[130px]">
                          {deal.source}
                        </span>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-[#EAE8E1] flex items-center justify-between text-[10px] text-[#8E8A80]">
                        <span>{deal.owner}</span>
                        <span className="font-mono">Задач: {deal.tasks.filter((t) => !t.done).length}</span>
                      </div>
                    </div>
                  ))}

                  {stageDeals.length === 0 && (
                    <div className="py-8 text-center text-[11px] text-[#8E8A80] border border-dashed border-[#C7C3B9] rounded-sm">
                      Перетащите карточку сюда
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deal Detail Modal */}
      <AnimatePresence>
        {selectedDeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDealId(null)}
              className="fixed inset-0 bg-[#111214]/65 backdrop-blur-[2px]"
            />

            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 bg-white border border-[#D8D5CE] rounded-sm max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#D8D5CE] bg-[#F5F4F0] sticky top-0 z-10">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase text-[#C84B1D]">
                    <span>{PIPELINE_META[selectedDeal.pipeline].label}</span>
                    <span>·</span>
                    <span className="text-[#57554E]">Источник: {selectedDeal.source}</span>
                    {selectedDeal.isDemo && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-white border border-[#D8D5CE] text-[#6E6B62]">
                        ДЕМО
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-[#111214] mt-1">{selectedDeal.companyName}</h2>
                </div>
                <button
                  onClick={() => setSelectedDealId(null)}
                  className="p-1.5 text-[#57554E] hover:text-[#111214] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <div className="text-xs font-semibold text-[#57554E] mb-2">
                    Этап воронки (нажмите для перемещения):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PIPELINE_STAGES[selectedDeal.pipeline].map((st) => {
                      const current = selectedDeal.stage === st;
                      return (
                        <button
                          key={st}
                          onClick={() => moveDealStage(selectedDeal.id, st)}
                          className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                            current
                              ? 'bg-[#111214] text-white'
                              : 'bg-[#F5F4F0] hover:bg-[#EAE8E1] border border-[#D8D5CE] text-[#3F3E3A]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] space-y-2 text-xs">
                    <div className="text-[#6E6B62] font-mono uppercase text-[10px]">Контакты</div>
                    <div className="flex items-center gap-2 text-[#111214] font-bold">
                      <User className="w-3.5 h-3.5 text-[#C84B1D]" />
                      {selectedDeal.contactName}
                    </div>
                    <div className="text-[#57554E]">{selectedDeal.contactRole}</div>
                    <div className="flex items-center gap-2 text-[#3F3E3A] font-mono">
                      <Phone className="w-3.5 h-3.5 text-[#8E8A80]" />
                      {selectedDeal.phone}
                    </div>
                    <div className="flex items-center gap-2 text-[#C84B1D] truncate">
                      <Mail className="w-3.5 h-3.5 text-[#8E8A80]" />
                      {selectedDeal.email}
                    </div>
                  </div>

                  <div className="p-4 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] space-y-2 text-xs">
                    <div className="text-[#6E6B62] font-mono uppercase text-[10px]">Профиль</div>
                    <div className="flex items-center gap-2 text-[#111214] font-medium">
                      <Building2 className="w-3.5 h-3.5 text-[#C84B1D]" />
                      {selectedDeal.industry}
                    </div>
                    <div className="flex items-center gap-2 text-[#3F3E3A]">
                      <MapPin className="w-3.5 h-3.5 text-[#8E8A80]" />
                      {selectedDeal.region}
                    </div>
                    <div className="flex items-center gap-2 text-[#3F3E3A]">
                      <Tag className="w-3.5 h-3.5 text-[#8E8A80]" />
                      Ответственный: {selectedDeal.owner}
                    </div>
                  </div>

                  <div className="p-4 rounded-sm bg-[#111214] text-white space-y-2 text-xs">
                    <div className="text-[#9A968C] font-mono uppercase text-[10px]">
                      Потенциальная сумма (₽)
                    </div>
                    <div className="text-lg font-mono font-bold text-[#4ADE80]">
                      {formatRubFull(selectedDeal.amount)}
                    </div>
                    <input
                      type="number"
                      step={500000}
                      value={selectedDeal.amount}
                      onChange={(e) => updateDealAmount(selectedDeal.id, Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-sm bg-[#1C1E22] border border-[#32353D] font-mono text-xs text-white"
                    />
                    <div className="text-[10px] text-[#8E8A80]">Синхронизируется с кабинетом руководителя</div>
                  </div>
                </div>

                <div className="p-4 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-xs text-[#3F3E3A] leading-relaxed">
                  <div className="text-[10px] font-mono uppercase text-[#6E6B62] mb-1">Описание / Резюме</div>
                  {selectedDeal.summary}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-4 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
                    <div className="text-xs font-bold text-[#111214] flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-[#C84B1D]" />
                      Задачи ({selectedDeal.tasks.length})
                    </div>
                    <div className="space-y-2">
                      {selectedDeal.tasks.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => toggleDealTask(selectedDeal.id, t.id)}
                          className="w-full flex items-start gap-2.5 text-left p-2 rounded-sm bg-[#F5F4F0] hover:bg-[#EAE8E1] text-xs cursor-pointer"
                        >
                          {t.done ? (
                            <CheckSquare className="w-4 h-4 text-[#1F6E4A] shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-[#8E8A80] shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <div className={t.done ? 'line-through text-[#8E8A80]' : 'text-[#111214]'}>
                              {t.title}
                            </div>
                            <div className="text-[10px] font-mono text-[#6E6B62] mt-0.5">Срок: {t.dueDate}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="Новая задача..."
                        className="flex-1 px-3 py-1.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-xs text-[#111214]"
                      />
                      <input
                        type="date"
                        value={taskDue}
                        onChange={(e) => setTaskDue(e.target.value)}
                        className="px-2 py-1.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-xs text-[#3F3E3A]"
                      />
                      <button
                        onClick={() => {
                          if (!taskTitle.trim()) return;
                          addDealTask(selectedDeal.id, taskTitle, taskDue);
                          setTaskTitle('');
                        }}
                        className="px-3 py-1.5 rounded-sm bg-[#111214] text-white font-bold text-xs cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
                    <div className="text-xs font-bold text-[#111214] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#C84B1D]" />
                      Документы ({selectedDeal.documents.length})
                    </div>
                    <div className="space-y-2">
                      {selectedDeal.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-2 rounded-sm bg-[#F5F4F0] text-xs"
                        >
                          <div className="min-w-0">
                            <div className="text-[#111214] font-medium truncate">{doc.name}</div>
                            <div className="text-[10px] font-mono text-[#6E6B62]">
                              {doc.type} · {doc.date}
                            </div>
                          </div>
                        </div>
                      ))}
                      {selectedDeal.documents.length === 0 && (
                        <div className="text-xs text-[#8E8A80]">Документы пока не прикреплены</div>
                      )}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        placeholder="Название файла (напр. КП_УАП.pdf)"
                        className="flex-1 px-3 py-1.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-xs text-[#111214]"
                      />
                      <button
                        onClick={() => {
                          if (!docName.trim()) return;
                          addDealDocument(selectedDeal.id, docName, docType);
                          setDocName('');
                        }}
                        className="px-3 py-1.5 rounded-sm bg-[#111214] text-white font-semibold text-xs cursor-pointer"
                      >
                        Добавить
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-4 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
                    <div className="text-xs font-bold text-[#111214] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#C84B1D]" />
                      Комментарии ({selectedDeal.comments.length})
                    </div>
                    <div className="space-y-2 max-h-44 overflow-y-auto">
                      {selectedDeal.comments.map((c) => (
                        <div key={c.id} className="p-2.5 rounded-sm bg-[#F5F4F0] text-xs">
                          <div className="flex justify-between text-[10px] text-[#6E6B62]">
                            <span className="font-semibold text-[#111214]">{c.author}</span>
                            <span className="font-mono">{c.createdAt}</span>
                          </div>
                          <div className="text-[#3F3E3A] mt-1">{c.text}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Добавить комментарий..."
                        className="flex-1 px-3 py-1.5 rounded-sm bg-[#F5F4F0] border border-[#D8D5CE] text-xs text-[#111214]"
                      />
                      <button
                        onClick={() => {
                          if (!commentText.trim()) return;
                          addDealComment(selectedDeal.id, commentText);
                          setCommentText('');
                        }}
                        className="px-3 py-1.5 rounded-sm bg-[#C84B1D] text-white font-bold text-xs cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-sm bg-white border border-[#D8D5CE] space-y-3">
                    <div className="text-xs font-bold text-[#111214] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#C84B1D]" />
                      История взаимодействий
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {[...selectedDeal.history].reverse().map((h) => (
                        <div key={h.id} className="text-xs border-l-2 border-[#111214] pl-3 py-0.5">
                          <div className="text-[#111214]">{h.text}</div>
                          <div className="text-[10px] font-mono text-[#6E6B62]">{h.createdAt}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create New Deal Modal */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateOpen(false)}
              className="fixed inset-0 bg-[#111214]/65 backdrop-blur-[2px]"
            />

            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 bg-white border border-[#D8D5CE] rounded-sm max-w-lg w-full shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#D8D5CE] bg-[#F5F4F0]">
                <h3 className="text-base font-bold text-[#111214]">
                  Новая карточка · {PIPELINE_META[activePipeline].label}
                </h3>
                <button
                  onClick={() => setCreateOpen(false)}
                  className="p-1 text-[#57554E] hover:text-[#111214] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateDeal} className="p-6 space-y-3.5 text-xs">
                <input
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Название компании / фонда *"
                  className="w-full px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    placeholder="Контактное лицо"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                  />
                  <input
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    placeholder="Регион"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                  />
                  <input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Телефон"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                  />
                  <input
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Email"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    placeholder="Отрасль"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214]"
                  />
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="Сумма (₽)"
                    className="px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214] font-mono"
                  />
                </div>
                <textarea
                  rows={3}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Описание задачи или комментария..."
                  className="w-full px-3 py-2.5 rounded-sm bg-[#F5F4F0]/60 border border-[#D8D5CE] text-[#111214] resize-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="px-4 py-2 rounded-sm border border-[#D8D5CE] text-[#57554E] cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold cursor-pointer"
                  >
                    Создать
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
