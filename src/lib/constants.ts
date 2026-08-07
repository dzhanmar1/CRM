import type { TransportType, LeadSource, LeadStatus, Priority, ShipmentStatus, CustomsStatus, DocumentType, TaskStatus, InvoiceStatus } from '@/types/database';

// ============================================================
// NAVIGATION
// ============================================================

export const NAV_ITEMS = [
  {
    title: 'Главная',
    href: '/dashboard',
    icon: 'LayoutDashboard',
    section: 'main',
  },
  {
    title: 'Лиды',
    href: '/dashboard/leads',
    icon: 'UserPlus',
    section: 'crm',
  },
  {
    title: 'Сделки',
    href: '/dashboard/deals',
    icon: 'Handshake',
    section: 'crm',
  },
  {
    title: 'Контакты',
    href: '/dashboard/contacts',
    icon: 'Users',
    section: 'crm',
  },
  {
    title: 'Компании',
    href: '/dashboard/companies',
    icon: 'Building2',
    section: 'crm',
  },
  {
    title: 'Задачи',
    href: '/dashboard/tasks',
    icon: 'CheckSquare',
    section: 'crm',
  },
  {
    title: 'Грузы',
    href: '/dashboard/shipments',
    icon: 'Truck',
    section: 'logistics',
  },
  {
    title: 'Маршруты',
    href: '/dashboard/routes',
    icon: 'Route',
    section: 'logistics',
  },
  {
    title: 'Перевозчики',
    href: '/dashboard/carriers',
    icon: 'Ship',
    section: 'logistics',
  },
  {
    title: 'Документы',
    href: '/dashboard/documents',
    icon: 'FileText',
    section: 'logistics',
  },
  {
    title: 'Счета',
    href: '/dashboard/invoices',
    icon: 'Receipt',
    section: 'finance',
  },
  {
    title: 'Аналитика',
    href: '/dashboard/analytics',
    icon: 'BarChart3',
    section: 'analytics',
  },
  {
    title: 'Настройки',
    href: '/dashboard/settings',
    icon: 'Settings',
    section: 'system',
  },
] as const;

export const NAV_SECTIONS = {
  main: 'Обзор',
  crm: 'CRM',
  logistics: 'Логистика',
  finance: 'Финансы',
  analytics: 'Аналитика',
  system: 'Система',
} as const;

// ============================================================
// TRANSPORT TYPES
// ============================================================

export const TRANSPORT_TYPE_LABELS: Record<TransportType, string> = {
  auto: 'Автоперевозка',
  air: 'Авиаперевозка',
  rail: 'ЖД перевозка',
  sea: 'Морская перевозка',
  multimodal: 'Мультимодальная',
  special: 'Спецгруз',
};

export const TRANSPORT_TYPE_ICONS: Record<TransportType, string> = {
  auto: 'Truck',
  air: 'Plane',
  rail: 'TrainFront',
  sea: 'Ship',
  multimodal: 'Container',
  special: 'PackageCheck',
};

export const TRANSPORT_TYPE_COLORS: Record<TransportType, string> = {
  auto: '#3b82f6',
  air: '#8b5cf6',
  rail: '#f59e0b',
  sea: '#06b6d4',
  multimodal: '#10b981',
  special: '#ef4444',
};

// ============================================================
// LEAD
// ============================================================

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Сайт',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  phone: 'Звонок',
  email: 'Email',
  referral: 'Рекомендация',
  manual: 'Вручную',
  other: 'Другое',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Новый',
  contacted: 'Связались',
  qualified: 'Квалифицирован',
  converted: 'Конвертирован',
  lost: 'Потерян',
};

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  new: '#6366f1',
  contacted: '#8b5cf6',
  qualified: '#f59e0b',
  converted: '#22c55e',
  lost: '#ef4444',
};

// ============================================================
// PRIORITY
// ============================================================

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  urgent: 'Срочный',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: '#94a3b8',
  medium: '#3b82f6',
  high: '#f59e0b',
  urgent: '#ef4444',
};

// ============================================================
// SHIPMENT
// ============================================================

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  pending: 'Ожидает',
  picked_up: 'Забран',
  in_transit: 'В пути',
  at_customs: 'На таможне',
  customs_cleared: 'Растаможен',
  at_warehouse: 'На складе',
  out_for_delivery: 'На доставке',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

export const SHIPMENT_STATUS_COLORS: Record<ShipmentStatus, string> = {
  pending: '#94a3b8',
  picked_up: '#6366f1',
  in_transit: '#3b82f6',
  at_customs: '#f59e0b',
  customs_cleared: '#10b981',
  at_warehouse: '#8b5cf6',
  out_for_delivery: '#06b6d4',
  delivered: '#22c55e',
  cancelled: '#ef4444',
};

export const CUSTOMS_STATUS_LABELS: Record<CustomsStatus, string> = {
  not_required: 'Не требуется',
  pending: 'Ожидает',
  in_progress: 'В процессе',
  cleared: 'Пройдена',
  rejected: 'Отклонена',
};

// ============================================================
// DOCUMENTS
// ============================================================

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  invoice: 'Инвойс',
  cmr: 'CMR',
  bill_of_lading: 'Коносамент',
  customs_declaration: 'Таможенная декларация',
  certificate: 'Сертификат',
  packing_list: 'Упаковочный лист',
  insurance: 'Страховка',
  contract: 'Договор',
  power_of_attorney: 'Доверенность',
  other: 'Другое',
};

// ============================================================
// TASKS
// ============================================================

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  done: 'Выполнено',
  cancelled: 'Отменено',
};

export const TASK_STATUS_COLORS: Record<TaskStatus, string> = {
  todo: '#94a3b8',
  in_progress: '#3b82f6',
  done: '#22c55e',
  cancelled: '#ef4444',
};

// ============================================================
// INVOICES
// ============================================================

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Черновик',
  sent: 'Отправлен',
  paid: 'Оплачен',
  partially_paid: 'Частично оплачен',
  overdue: 'Просрочен',
  cancelled: 'Отменён',
};

export const INVOICE_STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: '#94a3b8',
  sent: '#3b82f6',
  paid: '#22c55e',
  partially_paid: '#f59e0b',
  overdue: '#ef4444',
  cancelled: '#6b7280',
};
