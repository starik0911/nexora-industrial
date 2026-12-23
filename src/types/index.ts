export type Language = 'ru' | 'en';

export type PipelineType = 'sales' | 'partners' | 'investors';

export type SalesStage =
  | 'Новый лид'
  | 'Квалификация'
  | 'Контакт установлен'
  | 'Техническая консультация'
  | 'Расчёт'
  | 'КП'
  | 'Переговоры'
  | 'Договор'
  | 'Оплата';

export type PartnerStage =
  | 'Найден'
  | 'Первый контакт'
  | 'Переговоры'
  | 'Согласование условий'
  | 'Активный партнёр';

export type InvestorStage =
  | 'Найден'
  | 'Первый контакт'
  | 'Презентация'
  | 'Проверка проекта'
  | 'Переговоры'
  | 'Решение';

export type DealStage = SalesStage | PartnerStage | InvestorStage;

export const PIPELINE_STAGES: Record<PipelineType, DealStage[]> = {
  sales: [
    'Новый лид',
    'Квалификация',
    'Контакт установлен',
    'Техническая консультация',
    'Расчёт',
    'КП',
    'Переговоры',
    'Договор',
    'Оплата',
  ],
  partners: [
    'Найден',
    'Первый контакт',
    'Переговоры',
    'Согласование условий',
    'Активный партнёр',
  ],
  investors: [
    'Найден',
    'Первый контакт',
    'Презентация',
    'Проверка проекта',
    'Переговоры',
    'Решение',
  ],
};

export const PIPELINE_META: Record<
  PipelineType,
  { label: string; shortLabel: string; description: string; accent: string }
> = {
  sales: {
    label: 'Покупатели оборудования',
    shortLabel: 'Продажи',
    description: 'Промышленные предприятия, агрохолдинги и производственные площадки',
    accent: 'cyan',
  },
  partners: {
    label: 'Коммерческие партнёры',
    shortLabel: 'Партнёры',
    description: 'Инжиниринг, проектные институты, подрядчики, дилеры и зарубежные каналы',
    accent: 'indigo',
  },
  investors: {
    label: 'Инвесторы',
    shortLabel: 'Инвесторы',
    description: 'Венчурные и промышленные фонды, стратегические и частные инвесторы',
    accent: 'emerald',
  },
};

export interface DealTask {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
}

export interface DealComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface DealHistoryItem {
  id: string;
  text: string;
  createdAt: string;
}

export interface DealDocument {
  id: string;
  name: string;
  type: string;
  date: string;
}

export interface Deal {
  id: string;
  pipeline: PipelineType;
  stage: DealStage;
  companyName: string;
  contactName: string;
  contactRole: string;
  phone: string;
  email: string;
  region: string;
  industry: string;
  partnerCategory?: PartnerCategory;
  amount: number; // Ориентировочная сумма в рублях
  owner: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
  summary: string;
  tasks: DealTask[];
  comments: DealComment[];
  history: DealHistoryItem[];
  documents: DealDocument[];
}

export type BusinessSize = 'Крупный бизнес' | 'Средний бизнес' | 'Холдинг';

export type DataSourceType =
  | 'Открытый бизнес-каталог'
  | 'Официальный сайт'
  | 'Портал закупок'
  | 'Отраслевой реестр'
  | 'CSV-импорт';

export interface EnterpriseLead {
  id: string;
  name: string;
  industry: string;
  region: string;
  size: BusinessSize;
  innMock: string;
  website: string;
  contactName: string;
  contactRole: string;
  phone: string;
  email: string;
  sourceType: DataSourceType;
  sourceNote: string;
  aiNeedAnalysis: string;
  painPoints: string[];
  recommendedSolution: string;
  score: number; // 0-100
  estimatedBudget: number;
  isDemo: boolean;
  addedToCrmDealId?: string;
}

export type PartnerCategory =
  | 'Инжиниринговые компании'
  | 'Проектные институты'
  | 'Производители промышленного оборудования'
  | 'Экологические консультанты'
  | 'Дилеры и дистрибьюторы'
  | 'Строительные подрядчики'
  | 'Зарубежные партнёры';

export const PARTNER_CATEGORIES: PartnerCategory[] = [
  'Инжиниринговые компании',
  'Проектные институты',
  'Производители промышленного оборудования',
  'Экологические консультанты',
  'Дилеры и дистрибьюторы',
  'Строительные подрядчики',
  'Зарубежные партнёры',
];

export interface PartnerLead {
  id: string;
  name: string;
  category: PartnerCategory;
  specialization: string;
  region: string;
  website: string;
  contactName: string;
  contactRole: string;
  phone: string;
  email: string;
  cooperationFormat: string;
  aiSynergyAnalysis: string;
  score: number; // 0-100
  estimatedAnnualVolume: number;
  sourceType: DataSourceType;
  sourceNote: string;
  isDemo: boolean;
  addedToCrmDealId?: string;
}

export type UserRole = 'ceo' | 'sales' | 'investor';

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  email: string;
  password: string;
  avatarInitials: string;
}
