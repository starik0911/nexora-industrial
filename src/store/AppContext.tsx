import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  PIPELINE_STAGES,
  type Deal,
  type DealStage,
  type DemoUser,
  type EnterpriseLead,
  type Language,
  type PartnerLead,
  type PipelineType,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_DEALS,
  INITIAL_ENTERPRISES,
  INITIAL_PARTNERS,
} from '../data/demoData';

const STORAGE_KEY = 'nexora_industrial_demo_v1';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionPath?: string;
  variant?: 'success' | 'info' | 'warning';
}

interface StoredState {
  deals: Deal[];
  enterprises: EnterpriseLead[];
  partners: PartnerLead[];
  userId: string | null;
  language: Language;
}

interface NewLeadPayload {
  pipeline: PipelineType;
  companyName: string;
  contactName: string;
  contactRole?: string;
  phone: string;
  email: string;
  region?: string;
  industry?: string;
  partnerCategory?: Deal['partnerCategory'];
  amount?: number;
  source: string;
  summary: string;
  isDemo?: boolean;
}

interface AppContextValue {
  deals: Deal[];
  enterprises: EnterpriseLead[];
  partners: PartnerLead[];
  currentUser: DemoUser | null;
  language: Language;
  toasts: ToastMessage[];
  setLanguage: (lang: Language) => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  quickLogin: (userId: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  addDeal: (payload: NewLeadPayload) => Deal;
  moveDealStage: (dealId: string, newStage: DealStage) => void;
  updateDealAmount: (dealId: string, amount: number) => void;
  addDealComment: (dealId: string, text: string) => void;
  addDealTask: (dealId: string, title: string, dueDate: string) => void;
  toggleDealTask: (dealId: string, taskId: string) => void;
  addDealDocument: (dealId: string, name: string, type: string) => void;
  addEnterpriseToCrm: (enterpriseId: string) => Deal | null;
  addPartnerToCrm: (partnerId: string) => Deal | null;
  importEnterprises: (items: EnterpriseLead[]) => void;
  importPartners: (items: PartnerLead[]) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function nowDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function nowDateTimeStr() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      return {
        deals: Array.isArray(parsed.deals) ? parsed.deals : INITIAL_DEALS,
        enterprises: Array.isArray(parsed.enterprises) ? parsed.enterprises : INITIAL_ENTERPRISES,
        partners: Array.isArray(parsed.partners) ? parsed.partners : INITIAL_PARTNERS,
        userId: parsed.userId !== undefined ? parsed.userId : 'usr-ceo',
        language: parsed.language === 'en' ? 'en' : 'ru',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    deals: INITIAL_DEALS,
    enterprises: INITIAL_ENTERPRISES,
    partners: INITIAL_PARTNERS,
    userId: 'usr-ceo',
    language: 'ru',
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const currentUser = state.userId
    ? DEMO_USERS.find((u) => u.id === state.userId) ?? null
    : null;

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6500);
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const login = useCallback((email: string, password: string) => {
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password.trim()
    );
    if (!found) {
      return { ok: false, error: 'Неверный email или пароль (используйте демо-доступы ниже)' };
    }
    setState((prev) => ({ ...prev, userId: found.id }));
    return { ok: true };
  }, []);

  const quickLogin = useCallback((userId: string) => {
    setState((prev) => ({ ...prev, userId }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, userId: null }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh: StoredState = {
      deals: INITIAL_DEALS,
      enterprises: INITIAL_ENTERPRISES,
      partners: INITIAL_PARTNERS,
      userId: state.userId ?? 'usr-ceo',
      language: state.language,
    };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast({
      title: 'Демонстрационные данные сброшены',
      description: 'Восстановлена исходная база предприятий, партнёров и сделок CRM.',
      variant: 'info',
    });
  }, [state.userId, state.language, pushToast]);

  const addDeal = useCallback(
    (payload: NewLeadPayload): Deal => {
      const initialStage = PIPELINE_STAGES[payload.pipeline][0];
      const newDeal: Deal = {
        id: `deal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        pipeline: payload.pipeline,
        stage: initialStage,
        companyName: payload.companyName.trim(),
        contactName: payload.contactName.trim() || 'Контакт не указан',
        contactRole: payload.contactRole?.trim() || 'Представитель компании',
        phone: payload.phone.trim() || '—',
        email: payload.email.trim() || '—',
        region: payload.region?.trim() || 'Россия (уточняется)',
        industry: payload.industry?.trim() || 'Промышленность',
        partnerCategory: payload.partnerCategory,
        amount: payload.amount ?? (payload.pipeline === 'investors' ? 50000000 : 25000000),
        owner: currentUser?.name ?? 'Ростислав Волков',
        source: payload.source,
        createdAt: nowDateStr(),
        updatedAt: nowDateStr(),
        isDemo: payload.isDemo ?? false,
        summary: payload.summary,
        tasks: [
          {
            id: `t-${Date.now()}`,
            title: 'Провести первичный контакт и уточнить техническое задание',
            dueDate: nowDateStr(),
            done: false,
          },
        ],
        comments: [],
        history: [
          {
            id: `h-${Date.now()}`,
            text: `Создана карточка (${payload.source}) → этап «${initialStage}»`,
            createdAt: nowDateTimeStr(),
          },
        ],
        documents: [],
      };
      setState((prev) => ({
        ...prev,
        deals: [newDeal, ...prev.deals],
      }));
      return newDeal;
    },
    [currentUser]
  );

  const moveDealStage = useCallback((dealId: string, newStage: DealStage) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => {
        if (d.id !== dealId || d.stage === newStage) return d;
        return {
          ...d,
          stage: newStage,
          updatedAt: nowDateStr(),
          history: [
            ...d.history,
            {
              id: `h-${Date.now()}`,
              text: `Перемещено с этапа «${d.stage}» на «${newStage}»`,
              createdAt: nowDateTimeStr(),
            },
          ],
        };
      }),
    }));
  }, []);

  const updateDealAmount = useCallback((dealId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              amount: Math.max(0, amount),
              updatedAt: nowDateStr(),
              history: [
                ...d.history,
                {
                  id: `h-${Date.now()}`,
                  text: `Обновлена ориентировочная сумма сделки: ${amount.toLocaleString('ru-RU')} ₽`,
                  createdAt: nowDateTimeStr(),
                },
              ],
            }
          : d
      ),
    }));
  }, []);

  const addDealComment = useCallback(
    (dealId: string, text: string) => {
      if (!text.trim()) return;
      const author = currentUser?.name ?? 'Пользователь';
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id === dealId
            ? {
                ...d,
                updatedAt: nowDateStr(),
                comments: [
                  ...d.comments,
                  {
                    id: `c-${Date.now()}`,
                    author,
                    text: text.trim(),
                    createdAt: nowDateTimeStr(),
                  },
                ],
              }
            : d
        ),
      }));
    },
    [currentUser]
  );

  const addDealTask = useCallback((dealId: string, title: string, dueDate: string) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              updatedAt: nowDateStr(),
              tasks: [
                ...d.tasks,
                {
                  id: `t-${Date.now()}`,
                  title: title.trim(),
                  dueDate: dueDate || nowDateStr(),
                  done: false,
                },
              ],
            }
          : d
      ),
    }));
  }, []);

  const toggleDealTask = useCallback((dealId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : d
      ),
    }));
  }, []);

  const addDealDocument = useCallback((dealId: string, name: string, type: string) => {
    if (!name.trim()) return;
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              documents: [
                ...d.documents,
                {
                  id: `doc-${Date.now()}`,
                  name: name.trim(),
                  type: type.trim() || 'Документ',
                  date: nowDateStr(),
                },
              ],
              history: [
                ...d.history,
                {
                  id: `h-${Date.now()}`,
                  text: `Прикреплён документ: ${name.trim()}`,
                  createdAt: nowDateTimeStr(),
                },
              ],
            }
          : d
      ),
    }));
  }, []);

  const addEnterpriseToCrm = useCallback(
    (enterpriseId: string): Deal | null => {
      const ent = state.enterprises.find((e) => e.id === enterpriseId);
      if (!ent) return null;
      if (ent.addedToCrmDealId) {
        return state.deals.find((d) => d.id === ent.addedToCrmDealId) ?? null;
      }
      const deal = addDeal({
        pipeline: 'sales',
        companyName: ent.name,
        contactName: ent.contactName,
        contactRole: ent.contactRole,
        phone: ent.phone,
        email: ent.email,
        region: ent.region,
        industry: ent.industry,
        amount: ent.estimatedBudget,
        source: `B2B Intelligence (${ent.sourceType})`,
        summary: `Скоринг: ${ent.score}/100. ${ent.aiNeedAnalysis}`,
        isDemo: ent.isDemo,
      });
      setState((prev) => ({
        ...prev,
        enterprises: prev.enterprises.map((e) =>
          e.id === enterpriseId ? { ...e, addedToCrmDealId: deal.id } : e
        ),
      }));
      pushToast({
        title: 'Предприятие добавлено в CRM',
        description: `${ent.name} → воронка «Покупатели оборудования»`,
        actionLabel: 'Открыть CRM',
        actionPath: '/platform/crm?pipeline=sales',
        variant: 'success',
      });
      return deal;
    },
    [state.enterprises, state.deals, addDeal, pushToast]
  );

  const addPartnerToCrm = useCallback(
    (partnerId: string): Deal | null => {
      const prt = state.partners.find((p) => p.id === partnerId);
      if (!prt) return null;
      if (prt.addedToCrmDealId) {
        return state.deals.find((d) => d.id === prt.addedToCrmDealId) ?? null;
      }
      const deal = addDeal({
        pipeline: 'partners',
        companyName: prt.name,
        contactName: prt.contactName,
        contactRole: prt.contactRole,
        phone: prt.phone,
        email: prt.email,
        region: prt.region,
        industry: prt.category,
        partnerCategory: prt.category,
        amount: prt.estimatedAnnualVolume,
        source: `B2B Intelligence (${prt.sourceType})`,
        summary: `Формат: ${prt.cooperationFormat}. Скоринг: ${prt.score}/100.`,
        isDemo: prt.isDemo,
      });
      setState((prev) => ({
        ...prev,
        partners: prev.partners.map((p) =>
          p.id === partnerId ? { ...p, addedToCrmDealId: deal.id } : p
        ),
      }));
      pushToast({
        title: 'Партнёр добавлен в CRM',
        description: `${prt.name} → воронка «Коммерческие партнёры»`,
        actionLabel: 'Открыть воронку',
        actionPath: '/platform/crm?pipeline=partners',
        variant: 'success',
      });
      return deal;
    },
    [state.partners, state.deals, addDeal, pushToast]
  );

  const importEnterprises = useCallback(
    (items: EnterpriseLead[]) => {
      setState((prev) => ({
        ...prev,
        enterprises: [...items, ...prev.enterprises],
      }));
      pushToast({
        title: `Импортировано предприятий: ${items.length}`,
        description: 'Записи добавлены в базу B2B Intelligence и доступны для скоринга и выгрузки в CRM.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const importPartners = useCallback(
    (items: PartnerLead[]) => {
      setState((prev) => ({
        ...prev,
        partners: [...items, ...prev.partners],
      }));
      pushToast({
        title: `Импортировано партнёров: ${items.length}`,
        description: 'Записи добавлены в базу поиска B2B-партнёров.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        deals: state.deals,
        enterprises: state.enterprises,
        partners: state.partners,
        currentUser,
        language: state.language,
        toasts,
        setLanguage,
        login,
        quickLogin,
        logout,
        resetDemoData,
        addDeal,
        moveDealStage,
        updateDealAmount,
        addDealComment,
        addDealTask,
        toggleDealTask,
        addDealDocument,
        addEnterpriseToCrm,
        addPartnerToCrm,
        importEnterprises,
        importPartners,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
