// ============================================================
// CRM SaaS Platform — TypeScript Database Types
// Generated from SQL schema
// ============================================================

// ============================================================
// ENUMS
// ============================================================

export type TariffPlan = 'free' | 'starter' | 'business' | 'enterprise';

export type UserRole = 'super_admin' | 'owner' | 'admin' | 'manager' | 'logistician' | 'accountant' | 'viewer';

export type LeadSource = 'website' | 'whatsapp' | 'telegram' | 'phone' | 'email' | 'referral' | 'manual' | 'other';

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TransportType = 'auto' | 'air' | 'rail' | 'sea' | 'multimodal' | 'special';

export type ShipmentStatus = 
  | 'pending' | 'picked_up' | 'in_transit' | 'at_customs'
  | 'customs_cleared' | 'at_warehouse' | 'out_for_delivery'
  | 'delivered' | 'cancelled';

export type CustomsStatus = 'not_required' | 'pending' | 'in_progress' | 'cleared' | 'rejected';

export type DocumentType = 
  | 'invoice' | 'cmr' | 'bill_of_lading' | 'customs_declaration'
  | 'certificate' | 'packing_list' | 'insurance' | 'contract'
  | 'power_of_attorney' | 'other';

export type DocumentStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';

export type PaymentMethod = 'bank_transfer' | 'cash' | 'card' | 'kaspi' | 'other';

export type RateUnit = 'kg' | 'cbm' | 'container' | 'truck' | 'flat';

export type ShipmentEventType = 
  | 'created' | 'picked_up' | 'departed' | 'arrived'
  | 'customs_submitted' | 'customs_cleared' | 'warehoused'
  | 'out_for_delivery' | 'delivered' | 'delayed' | 'issue' | 'note';

export type NotificationType = 
  | 'task_assigned' | 'task_due' | 'deal_stage_changed' | 'deal_assigned'
  | 'new_lead' | 'lead_assigned' | 'shipment_status' | 'payment_received'
  | 'document_uploaded' | 'comment_added' | 'mention' | 'system';

export type ActivityAction = 
  | 'created' | 'updated' | 'deleted' | 'status_changed' 
  | 'assigned' | 'commented' | 'uploaded' | 'converted';

export type EntityType = 'deal' | 'lead' | 'shipment' | 'task' | 'contact' | 'company';

// ============================================================
// TABLE TYPES
// ============================================================

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  country: string;
  currency: string;
  tariff_plan: TariffPlan;
  is_lifetime_free: boolean;
  max_users: number;
  max_deals_per_month: number;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  organization_id: string | null;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  last_seen_at: string | null;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface OrganizationInvite {
  id: string;
  organization_id: string;
  email: string;
  role: UserRole;
  invited_by: string | null;
  token: string;
  accepted_at: string | null;
  expires_at: string;
  created_at: string;
}

export interface PipelineStage {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  color: string;
  position: number;
  is_default: boolean;
  is_won: boolean;
  is_lost: boolean;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  organization_id: string;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  tax_id: string | null;
  bank_details: Record<string, unknown>;
  notes: string | null;
  tags: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  organization_id: string;
  company_id: string | null;
  first_name: string;
  last_name: string;
  position: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  telegram: string | null;
  avatar_url: string | null;
  notes: string | null;
  tags: string[];
  is_primary: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  company?: Company;
}

export interface Lead {
  id: string;
  organization_id: string;
  contact_id: string | null;
  company_id: string | null;
  title: string;
  source: LeadSource;
  status: LeadStatus;
  priority: Priority;
  cargo_description: string | null;
  origin_city: string | null;
  destination_city: string | null;
  transport_type: TransportType | null;
  estimated_weight: number | null;
  estimated_volume: number | null;
  assigned_to: string | null;
  converted_deal_id: string | null;
  notes: string | null;
  tags: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  contact?: Contact;
  company?: Company;
  assignee?: Profile;
}

export interface Deal {
  id: string;
  organization_id: string;
  lead_id: string | null;
  contact_id: string | null;
  company_id: string | null;
  stage_id: string | null;
  title: string;
  deal_number: string | null;
  amount: number;
  currency: string;
  probability: number;
  transport_type: TransportType | null;
  origin_city: string | null;
  destination_city: string | null;
  assigned_to: string | null;
  expected_close_date: string | null;
  actual_close_date: string | null;
  won: boolean | null;
  lost_reason: string | null;
  notes: string | null;
  tags: string[];
  position: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  stage?: PipelineStage;
  contact?: Contact;
  company?: Company;
  assignee?: Profile;
  shipments?: Shipment[];
}

export interface Route {
  id: string;
  organization_id: string;
  name: string;
  origin: string;
  origin_country: string | null;
  destination: string;
  destination_country: string | null;
  transport_type: TransportType | null;
  transit_points: string[];
  avg_duration_days: number | null;
  base_rate: number | null;
  rate_currency: string;
  rate_unit: RateUnit;
  notes: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Carrier {
  id: string;
  organization_id: string;
  name: string;
  type: string[];
  countries: string[];
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  tax_id: string | null;
  bank_details: Record<string, unknown>;
  rating: number;
  total_shipments: number;
  notes: string | null;
  is_active: boolean;
  tags: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Shipment {
  id: string;
  organization_id: string;
  deal_id: string | null;
  route_id: string | null;
  carrier_id: string | null;
  shipment_number: string | null;
  transport_type: TransportType | null;
  cargo_type: string | null;
  cargo_description: string | null;
  origin: string;
  destination: string;
  transit_points: string[];
  weight: number | null;
  volume: number | null;
  packages_count: number | null;
  packaging_type: string | null;
  cost_client: number;
  cost_carrier: number;
  currency: string;
  status: ShipmentStatus;
  customs_status: CustomsStatus;
  pickup_date: string | null;
  estimated_delivery: string | null;
  actual_delivery: string | null;
  manager_id: string | null;
  logistician_id: string | null;
  notes: string | null;
  tags: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  deal?: Deal;
  route?: Route;
  carrier?: Carrier;
  manager?: Profile;
  logistician?: Profile;
  events?: ShipmentEvent[];
  documents?: Document[];
}

export interface ShipmentEvent {
  id: string;
  organization_id: string;
  shipment_id: string;
  event_type: ShipmentEventType;
  title: string;
  description: string | null;
  location: string | null;
  occurred_at: string;
  created_by: string | null;
  created_at: string;
}

export interface Document {
  id: string;
  organization_id: string;
  shipment_id: string | null;
  deal_id: string | null;
  name: string;
  type: DocumentType;
  file_url: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  status: DocumentStatus;
  notes: string | null;
  uploaded_by: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  organization_id: string;
  deal_id: string | null;
  shipment_id: string | null;
  contact_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  assigned_to: string | null;
  created_by: string | null;
  due_date: string | null;
  completed_at: string | null;
  tags: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  assignee?: Profile;
  deal?: Deal;
}

export interface Comment {
  id: string;
  organization_id: string;
  entity_type: EntityType;
  entity_id: string;
  content: string;
  author_id: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  author?: Profile;
}

export interface Invoice {
  id: string;
  organization_id: string;
  deal_id: string | null;
  company_id: string | null;
  contact_id: string | null;
  invoice_number: string;
  status: InvoiceStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  paid_amount: number;
  currency: string;
  issue_date: string;
  due_date: string | null;
  paid_date: string | null;
  items: InvoiceItem[];
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  deal?: Deal;
  company?: Company;
  payments?: Payment[];
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Payment {
  id: string;
  organization_id: string;
  invoice_id: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod | null;
  reference_number: string | null;
  paid_at: string;
  notes: string | null;
  recorded_by: string | null;
  created_at: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  is_active: boolean;
}

export interface ExchangeRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  source: string;
  effective_date: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  organization_id: string;
  user_id: string | null;
  entity_type: string;
  entity_id: string;
  action: ActivityAction;
  changes: Record<string, { old: unknown; new: unknown }>;
  description: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  // Relations
  user?: Profile;
}

export interface Notification {
  id: string;
  organization_id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string | null;
  entity_type: string | null;
  entity_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

// ============================================================
// HELPER TYPES
// ============================================================

export interface DealWithRelations extends Omit<Deal, 'stage' | 'contact' | 'company' | 'assignee'> {
  stage: PipelineStage;
  contact: Contact | null;
  company: Company | null;
  assignee: Profile | null;
}

export interface KanbanColumn {
  stage: PipelineStage;
  deals: DealWithRelations[];
}

export interface DashboardStats {
  totalDeals: number;
  activeDeals: number;
  newLeadsThisWeek: number;
  revenueThisMonth: number;
  conversionRate: number;
  avgDealSize: number;
  dealsByStage: { stage: string; count: number; color: string }[];
  recentActivities: ActivityLog[];
  todayTasks: Task[];
}
