-- Cash-Flow Ledger Database Schema & RLS Security Policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('business', 'lender_admin')) DEFAULT 'business',
  business_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('retail', 'subscription', 'b2b_supplier', 'gig_worker')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  pending BOOLEAN DEFAULT FALSE,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SCORE_HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.score_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  factors JSONB NOT NULL,
  computed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ROUTING_DECISIONS TABLE
CREATE TABLE IF NOT EXISTS public.routing_decisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product TEXT NOT NULL,
  route TEXT NOT NULL,
  reasoning TEXT NOT NULL,
  matched_lenders JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'declined', 'routed_marketplace')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  label TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. AUDIT_LOG TABLE
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  business_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.score_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routing_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is lender_admin
CREATE OR REPLACE FUNCTION public.is_lender_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'lender_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Users view own profile or admins view all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_lender_admin());

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Transactions Policies
CREATE POLICY "Businesses view own transactions or admins view all"
  ON public.transactions FOR SELECT
  USING (auth.uid() = business_id OR public.is_lender_admin());

CREATE POLICY "Businesses insert own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = business_id);

-- Score History Policies
CREATE POLICY "Businesses view own score history or admins view all"
  ON public.score_history FOR SELECT
  USING (auth.uid() = business_id OR public.is_lender_admin());

CREATE POLICY "Businesses insert own score history"
  ON public.score_history FOR INSERT
  WITH CHECK (auth.uid() = business_id OR public.is_lender_admin());

-- Routing Decisions Policies
CREATE POLICY "Businesses view own routing or admins view all"
  ON public.routing_decisions FOR SELECT
  USING (auth.uid() = business_id OR public.is_lender_admin());

CREATE POLICY "Admins write routing decisions"
  ON public.routing_decisions FOR INSERT
  WITH CHECK (public.is_lender_admin() OR auth.uid() = business_id);

CREATE POLICY "Admins update routing decisions"
  ON public.routing_decisions FOR UPDATE
  USING (public.is_lender_admin());

-- Documents Policies
CREATE POLICY "Businesses manage own docs or admins view all"
  ON public.documents FOR SELECT
  USING (auth.uid() = business_id OR public.is_lender_admin());

CREATE POLICY "Businesses upload own docs"
  ON public.documents FOR INSERT
  WITH CHECK (auth.uid() = business_id);

-- Audit Log Policies
CREATE POLICY "Admins view audit log or businesses view own audit"
  ON public.audit_log FOR SELECT
  USING (public.is_lender_admin() OR auth.uid() = business_id);

CREATE POLICY "Admins insert audit log"
  ON public.audit_log FOR INSERT
  WITH CHECK (public.is_lender_admin());
