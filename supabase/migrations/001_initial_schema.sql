-- ============================================================
-- CRM SaaS Platform for Logistics Companies
-- Full Database Schema with Multi-tenancy (RLS)
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fuzzy text search

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Get current user's organization_id from JWT
CREATE OR REPLACE FUNCTION public.get_user_org_id()
RETURNS UUID AS $$
  SELECT (auth.jwt() -> 'user_metadata' ->> 'organization_id')::UUID;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Get current user's role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT (auth.jwt() -> 'user_metadata' ->> 'role')::TEXT;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. ORGANIZATIONS (Tenants)
-- ============================================================

CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL, -- URL-friendly name
  logo_url TEXT,
  website TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  country TEXT DEFAULT 'KZ',
  currency TEXT DEFAULT 'KZT',
  tariff_plan TEXT DEFAULT 'free' CHECK (tariff_plan IN ('free', 'starter', 'business', 'enterprise')),
  is_lifetime_free BOOLEAN DEFAULT FALSE,
  max_users INTEGER DEFAULT 5,
  max_deals_per_month INTEGER DEFAULT 100,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 2. PROFILES (extends auth.users)
-- ============================================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  phone TEXT,
  role TEXT DEFAULT 'manager' CHECK (role IN ('super_admin', 'owner', 'admin', 'manager', 'logistician', 'accountant', 'viewer')),
  is_active BOOLEAN DEFAULT TRUE,
  last_seen_at TIMESTAMPTZ,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 3. ORGANIZATION INVITES
-- ============================================================

CREATE TABLE public.organization_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'manager' CHECK (role IN ('admin', 'manager', 'logistician', 'accountant', 'viewer')),
  invited_by UUID REFERENCES public.profiles(id),
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  accepted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. PIPELINE STAGES (customizable deal stages)
-- ============================================================

CREATE TABLE public.pipeline_stages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1', -- indigo by default
  position INTEGER NOT NULL DEFAULT 0,
  is_default BOOLEAN DEFAULT FALSE, -- auto-assign new deals here
  is_won BOOLEAN DEFAULT FALSE,
  is_lost BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, slug)
);

CREATE TRIGGER update_pipeline_stages_updated_at
  BEFORE UPDATE ON public.pipeline_stages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 5. COMPANIES (client companies / shippers)
-- ============================================================

CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  website TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  tax_id TEXT, -- ИИН/БИН
  bank_details JSONB DEFAULT '{}',
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_companies_org ON public.companies(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_companies_name ON public.companies USING gin(name gin_trgm_ops);

CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 6. CONTACTS
-- ============================================================

CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  first_name TEXT NOT NULL,
  last_name TEXT DEFAULT '',
  position TEXT, -- job title
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  telegram TEXT,
  avatar_url TEXT,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  is_primary BOOLEAN DEFAULT FALSE, -- primary contact for company
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contacts_org ON public.contacts(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_contacts_company ON public.contacts(company_id);
CREATE INDEX idx_contacts_name ON public.contacts USING gin(first_name gin_trgm_ops);

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON public.contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 7. LEADS
-- ============================================================

CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  
  -- Lead info
  title TEXT NOT NULL,
  source TEXT DEFAULT 'manual' CHECK (source IN ('website', 'whatsapp', 'telegram', 'phone', 'email', 'referral', 'manual', 'other')),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  
  -- Cargo description (initial)
  cargo_description TEXT,
  origin_city TEXT,
  destination_city TEXT,
  transport_type TEXT CHECK (transport_type IN ('auto', 'air', 'rail', 'sea', 'multimodal', 'special')),
  estimated_weight DECIMAL,
  estimated_volume DECIMAL,
  
  -- Assignment
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  converted_deal_id UUID, -- filled when converted to deal
  
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leads_org ON public.leads(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_leads_status ON public.leads(organization_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_leads_assigned ON public.leads(assigned_to) WHERE deleted_at IS NULL;

CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 8. DEALS (main entity = shipment order)
-- ============================================================

CREATE TABLE public.deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  stage_id UUID REFERENCES public.pipeline_stages(id) ON DELETE SET NULL,
  
  -- Deal info
  title TEXT NOT NULL,
  deal_number TEXT, -- auto-generated human-readable number
  amount DECIMAL DEFAULT 0,
  currency TEXT DEFAULT 'KZT',
  probability INTEGER DEFAULT 50 CHECK (probability >= 0 AND probability <= 100),
  
  -- Transport
  transport_type TEXT CHECK (transport_type IN ('auto', 'air', 'rail', 'sea', 'multimodal', 'special')),
  origin_city TEXT,
  destination_city TEXT,
  
  -- Assignment
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  -- Dates
  expected_close_date DATE,
  actual_close_date DATE,
  
  -- Result
  won BOOLEAN,
  lost_reason TEXT,
  
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  position INTEGER DEFAULT 0, -- for ordering in kanban
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_deals_org ON public.deals(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_stage ON public.deals(stage_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_assigned ON public.deals(assigned_to) WHERE deleted_at IS NULL;

-- Auto-generate deal number
CREATE OR REPLACE FUNCTION public.generate_deal_number()
RETURNS TRIGGER AS $$
DECLARE
  count_deals INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO count_deals
  FROM public.deals
  WHERE organization_id = NEW.organization_id;
  
  NEW.deal_number := 'D-' || LPAD(count_deals::TEXT, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_deal_number
  BEFORE INSERT ON public.deals
  FOR EACH ROW
  WHEN (NEW.deal_number IS NULL)
  EXECUTE FUNCTION public.generate_deal_number();

CREATE TRIGGER update_deals_updated_at
  BEFORE UPDATE ON public.deals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 9. ROUTES (route directory)
-- ============================================================

CREATE TABLE public.routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- e.g. "Шэньчжэнь → Астана (авто)"
  origin TEXT NOT NULL,
  origin_country TEXT,
  destination TEXT NOT NULL,
  destination_country TEXT,
  transport_type TEXT CHECK (transport_type IN ('auto', 'air', 'rail', 'sea', 'multimodal')),
  transit_points TEXT[] DEFAULT '{}',
  avg_duration_days INTEGER,
  base_rate DECIMAL, -- base price per kg/cbm
  rate_currency TEXT DEFAULT 'USD',
  rate_unit TEXT DEFAULT 'kg' CHECK (rate_unit IN ('kg', 'cbm', 'container', 'truck', 'flat')),
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_routes_org ON public.routes(organization_id) WHERE deleted_at IS NULL;

CREATE TRIGGER update_routes_updated_at
  BEFORE UPDATE ON public.routes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 10. CARRIERS (partners / transport companies)
-- ============================================================

CREATE TABLE public.carriers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT[] DEFAULT '{}', -- ['auto', 'air', 'rail']
  countries TEXT[] DEFAULT '{}',
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  tax_id TEXT,
  bank_details JSONB DEFAULT '{}',
  rating DECIMAL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  total_shipments INTEGER DEFAULT 0,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  tags TEXT[] DEFAULT '{}',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_carriers_org ON public.carriers(organization_id) WHERE deleted_at IS NULL;

CREATE TRIGGER update_carriers_updated_at
  BEFORE UPDATE ON public.carriers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 11. SHIPMENTS (cargo card)
-- ============================================================

CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  route_id UUID REFERENCES public.routes(id) ON DELETE SET NULL,
  carrier_id UUID REFERENCES public.carriers(id) ON DELETE SET NULL,
  
  -- Shipment info
  shipment_number TEXT,
  transport_type TEXT CHECK (transport_type IN ('auto', 'air', 'rail', 'sea', 'multimodal', 'special')),
  cargo_type TEXT,
  cargo_description TEXT,
  
  -- Route details
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  transit_points TEXT[] DEFAULT '{}',
  
  -- Dimensions
  weight DECIMAL, -- kg
  volume DECIMAL, -- cbm
  packages_count INTEGER,
  packaging_type TEXT,
  
  -- Financial
  cost_client DECIMAL DEFAULT 0, -- what client pays
  cost_carrier DECIMAL DEFAULT 0, -- what we pay carrier
  currency TEXT DEFAULT 'USD',
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending', 'picked_up', 'in_transit', 'at_customs', 
    'customs_cleared', 'at_warehouse', 'out_for_delivery', 
    'delivered', 'cancelled'
  )),
  customs_status TEXT DEFAULT 'not_required' CHECK (customs_status IN (
    'not_required', 'pending', 'in_progress', 'cleared', 'rejected'
  )),
  
  -- Dates
  pickup_date DATE,
  estimated_delivery DATE,
  actual_delivery DATE,
  
  -- Assignment
  manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  logistician_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_shipments_org ON public.shipments(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_shipments_deal ON public.shipments(deal_id);
CREATE INDEX idx_shipments_status ON public.shipments(organization_id, status) WHERE deleted_at IS NULL;

-- Auto-generate shipment number
CREATE OR REPLACE FUNCTION public.generate_shipment_number()
RETURNS TRIGGER AS $$
DECLARE
  count_shipments INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO count_shipments
  FROM public.shipments
  WHERE organization_id = NEW.organization_id;
  
  NEW.shipment_number := 'SH-' || LPAD(count_shipments::TEXT, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_shipment_number
  BEFORE INSERT ON public.shipments
  FOR EACH ROW
  WHEN (NEW.shipment_number IS NULL)
  EXECUTE FUNCTION public.generate_shipment_number();

CREATE TRIGGER update_shipments_updated_at
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 12. SHIPMENT EVENTS (tracking timeline)
-- ============================================================

CREATE TABLE public.shipment_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'created', 'picked_up', 'departed', 'arrived', 
    'customs_submitted', 'customs_cleared', 'warehoused',
    'out_for_delivery', 'delivered', 'delayed', 'issue', 'note'
  )),
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  occurred_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_shipment_events_shipment ON public.shipment_events(shipment_id);

-- ============================================================
-- 13. DOCUMENTS
-- ============================================================

CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  type TEXT DEFAULT 'other' CHECK (type IN (
    'invoice', 'cmr', 'bill_of_lading', 'customs_declaration',
    'certificate', 'packing_list', 'insurance', 'contract',
    'power_of_attorney', 'other'
  )),
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
  notes TEXT,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_documents_shipment ON public.documents(shipment_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_deal ON public.documents(deal_id) WHERE deleted_at IS NULL;

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 14. TASKS
-- ============================================================

CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'cancelled')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  tags TEXT[] DEFAULT '{}',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_org ON public.tasks(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_assigned ON public.tasks(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_deal ON public.tasks(deal_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_due ON public.tasks(due_date) WHERE deleted_at IS NULL AND status != 'done';

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 15. COMMENTS (polymorphic - for any entity)
-- ============================================================

CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  
  -- Polymorphic relation
  entity_type TEXT NOT NULL CHECK (entity_type IN ('deal', 'lead', 'shipment', 'task', 'contact', 'company')),
  entity_id UUID NOT NULL,
  
  content TEXT NOT NULL,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_entity ON public.comments(entity_type, entity_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_comments_org ON public.comments(organization_id) WHERE deleted_at IS NULL;

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 16. INVOICES
-- ============================================================

CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES public.deals(id) ON DELETE SET NULL,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  
  invoice_number TEXT NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled')),
  
  subtotal DECIMAL NOT NULL DEFAULT 0,
  tax_rate DECIMAL DEFAULT 0,
  tax_amount DECIMAL DEFAULT 0,
  total DECIMAL NOT NULL DEFAULT 0,
  paid_amount DECIMAL DEFAULT 0,
  currency TEXT DEFAULT 'KZT',
  
  issue_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  paid_date DATE,
  
  items JSONB DEFAULT '[]', -- [{description, quantity, unit_price, total}]
  notes TEXT,
  
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_invoices_org ON public.invoices(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_invoices_deal ON public.invoices(deal_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_invoices_status ON public.invoices(organization_id, status) WHERE deleted_at IS NULL;

-- Auto-generate invoice number
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TRIGGER AS $$
DECLARE
  count_invoices INTEGER;
  year_str TEXT;
BEGIN
  year_str := TO_CHAR(NOW(), 'YYYY');
  SELECT COUNT(*) + 1 INTO count_invoices
  FROM public.invoices
  WHERE organization_id = NEW.organization_id
    AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());
  
  NEW.invoice_number := 'INV-' || year_str || '-' || LPAD(count_invoices::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_invoice_number
  BEFORE INSERT ON public.invoices
  FOR EACH ROW
  WHEN (NEW.invoice_number IS NULL OR NEW.invoice_number = '')
  EXECUTE FUNCTION public.generate_invoice_number();

CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 17. PAYMENTS
-- ============================================================

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  
  amount DECIMAL NOT NULL,
  currency TEXT DEFAULT 'KZT',
  payment_method TEXT CHECK (payment_method IN ('bank_transfer', 'cash', 'card', 'kaspi', 'other')),
  reference_number TEXT, -- bank transaction reference
  
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX idx_payments_org ON public.payments(organization_id);

-- Auto-update invoice paid_amount and status after payment
CREATE OR REPLACE FUNCTION public.update_invoice_on_payment()
RETURNS TRIGGER AS $$
DECLARE
  total_paid DECIMAL;
  inv_total DECIMAL;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO total_paid
  FROM public.payments WHERE invoice_id = NEW.invoice_id;
  
  SELECT total INTO inv_total FROM public.invoices WHERE id = NEW.invoice_id;
  
  UPDATE public.invoices SET 
    paid_amount = total_paid,
    status = CASE 
      WHEN total_paid >= inv_total THEN 'paid'
      WHEN total_paid > 0 THEN 'partially_paid'
      ELSE status
    END,
    paid_date = CASE WHEN total_paid >= inv_total THEN NOW() ELSE NULL END
  WHERE id = NEW.invoice_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_payment_insert
  AFTER INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_invoice_on_payment();

-- ============================================================
-- 18. CURRENCIES & EXCHANGE RATES
-- ============================================================

CREATE TABLE public.currencies (
  code TEXT PRIMARY KEY, -- USD, KZT, RUB, CNY, EUR
  name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

INSERT INTO public.currencies (code, name, symbol) VALUES
  ('KZT', 'Казахстанский тенге', '₸'),
  ('USD', 'Доллар США', '$'),
  ('EUR', 'Евро', '€'),
  ('RUB', 'Российский рубль', '₽'),
  ('CNY', 'Китайский юань', '¥'),
  ('TRY', 'Турецкая лира', '₺'),
  ('GBP', 'Фунт стерлингов', '£'),
  ('AED', 'Дирхам ОАЭ', 'د.إ');

CREATE TABLE public.exchange_rates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_currency TEXT NOT NULL REFERENCES public.currencies(code),
  to_currency TEXT NOT NULL REFERENCES public.currencies(code),
  rate DECIMAL NOT NULL,
  source TEXT DEFAULT 'manual',
  effective_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_exchange_rates_pair ON public.exchange_rates(from_currency, to_currency, effective_date DESC);

-- ============================================================
-- 19. ACTIVITY LOG (Audit trail)
-- ============================================================

CREATE TABLE public.activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'status_changed', 'assigned', 'commented', 'uploaded', 'converted')),
  
  changes JSONB DEFAULT '{}', -- {field: {old: ..., new: ...}}
  description TEXT,
  
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_org ON public.activity_log(organization_id);
CREATE INDEX idx_activity_entity ON public.activity_log(entity_type, entity_id);
CREATE INDEX idx_activity_user ON public.activity_log(user_id);
CREATE INDEX idx_activity_created ON public.activity_log(created_at DESC);

-- ============================================================
-- 20. NOTIFICATIONS
-- ============================================================

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  type TEXT NOT NULL CHECK (type IN (
    'task_assigned', 'task_due', 'deal_stage_changed', 'deal_assigned',
    'new_lead', 'lead_assigned', 'shipment_status', 'payment_received',
    'document_uploaded', 'comment_added', 'mention', 'system'
  )),
  title TEXT NOT NULL,
  message TEXT,
  
  -- Link to entity
  entity_type TEXT,
  entity_id UUID,
  
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_org ON public.notifications(organization_id);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Organizations: users can see their own org
CREATE POLICY "Users can view own organization"
  ON public.organizations FOR SELECT
  USING (id = public.get_user_org_id());

CREATE POLICY "Owners can update own organization"
  ON public.organizations FOR UPDATE
  USING (id = public.get_user_org_id() AND public.get_user_role() IN ('owner', 'admin', 'super_admin'));

-- Profiles: users can see profiles in their org
CREATE POLICY "Users can view org profiles"
  ON public.profiles FOR SELECT
  USING (organization_id = public.get_user_org_id());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- Generic tenant isolation policy for all data tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN 
    SELECT unnest(ARRAY[
      'pipeline_stages', 'companies', 'contacts', 'leads', 'deals',
      'routes', 'carriers', 'shipments', 'shipment_events', 'documents',
      'tasks', 'comments', 'invoices', 'payments', 'activity_log',
      'notifications', 'organization_invites'
    ])
  LOOP
    EXECUTE format('
      CREATE POLICY "Tenant isolation select" ON public.%I 
        FOR SELECT USING (organization_id = public.get_user_org_id());
      CREATE POLICY "Tenant isolation insert" ON public.%I
        FOR INSERT WITH CHECK (organization_id = public.get_user_org_id());
      CREATE POLICY "Tenant isolation update" ON public.%I
        FOR UPDATE USING (organization_id = public.get_user_org_id());
      CREATE POLICY "Tenant isolation delete" ON public.%I
        FOR DELETE USING (organization_id = public.get_user_org_id());
    ', tbl, tbl, tbl, tbl);
  END LOOP;
END $$;

-- Notifications: users can only see their own
CREATE POLICY "Users see own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

-- ============================================================
-- SEED DATA: Default pipeline stages for new organizations
-- ============================================================

CREATE OR REPLACE FUNCTION public.seed_default_pipeline(org_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.pipeline_stages (organization_id, name, slug, color, position, is_default, is_won, is_lost) VALUES
    (org_id, 'Новая заявка', 'new', '#6366f1', 0, TRUE, FALSE, FALSE),
    (org_id, 'Расчёт', 'calculation', '#8b5cf6', 1, FALSE, FALSE, FALSE),
    (org_id, 'Согласование', 'negotiation', '#a855f7', 2, FALSE, FALSE, FALSE),
    (org_id, 'Оформление документов', 'documentation', '#ec4899', 3, FALSE, FALSE, FALSE),
    (org_id, 'В пути', 'in_transit', '#f59e0b', 4, FALSE, FALSE, FALSE),
    (org_id, 'Растаможка', 'customs', '#f97316', 5, FALSE, FALSE, FALSE),
    (org_id, 'Доставлен', 'delivered', '#22c55e', 6, FALSE, FALSE, FALSE),
    (org_id, 'Закрыт (успешно)', 'won', '#10b981', 7, FALSE, TRUE, FALSE),
    (org_id, 'Отклонён', 'lost', '#ef4444', 8, FALSE, FALSE, TRUE);
END;
$$ LANGUAGE plpgsql;

-- Auto-seed pipeline when a new organization is created
CREATE OR REPLACE FUNCTION public.on_org_created()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.seed_default_pipeline(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_org_insert
  AFTER INSERT ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.on_org_created();

-- ============================================================
-- SEED DATA: IPL Organization (lifetime free tenant)
-- ============================================================

-- Note: This seed data will be inserted when Supabase is connected.
-- For now, we have the SQL ready for the migration.

-- INSERT INTO public.organizations (name, slug, is_lifetime_free, tariff_plan, max_users, max_deals_per_month, country, currency)
-- VALUES ('Inter Power Logistics', 'ipl', TRUE, 'enterprise', 999, 99999, 'KZ', 'KZT');
