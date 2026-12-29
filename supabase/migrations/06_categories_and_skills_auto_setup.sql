-- ============================================================================
-- PATCH BRO ADMIN WEB PANEL - CATEGORIES & SKILLS AUTO SETUP
-- Migration File 06: Categories & Skills Tables, Indexes, Grants, and Policies
-- Description: Creates and ensures categories and skills tables exist,
--              configures RLS policies, grants permissions, and seeds starter data.
-- ============================================================================

-- 1. Ensure required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CREATE CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT DEFAULT 'Zap',
  icon_url TEXT,
  base_fare NUMERIC(10,2) NOT NULL DEFAULT 199.00 CHECK (base_fare >= 0.00),
  platform_fee_percent NUMERIC(5,2) NOT NULL DEFAULT 15.00 CHECK (platform_fee_percent >= 0.00 AND platform_fee_percent <= 100.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 1,
  active_workers_count INTEGER NOT NULL DEFAULT 0,
  base_charge_suggestions JSONB DEFAULT '{"diagnostic_visit": 199, "min_hourly_rate": 350, "emergency_surcharge": 150}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CREATE SKILLS TABLE
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  base_hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 250.00 CHECK (base_hourly_rate >= 0.00),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CREATE INDEXES
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON public.categories(display_order);
CREATE INDEX IF NOT EXISTS idx_skills_category_id ON public.skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_code ON public.skills(code);
CREATE INDEX IF NOT EXISTS idx_skills_is_active ON public.skills(is_active);

-- 5. GRANT PERMISSIONS (Essential for Supabase anon & authenticated roles)
GRANT ALL ON public.categories TO anon, authenticated, service_role;
GRANT ALL ON public.skills TO anon, authenticated, service_role;

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

-- Allow read access to all users
DROP POLICY IF EXISTS "categories_select_policy" ON public.categories;
CREATE POLICY "categories_select_policy" ON public.categories
  FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "skills_select_policy" ON public.skills;
CREATE POLICY "skills_select_policy" ON public.skills
  FOR SELECT TO public USING (true);

-- Allow insert/update/delete for authenticated and anon (admin panel operations)
DROP POLICY IF EXISTS "categories_insert_policy" ON public.categories;
CREATE POLICY "categories_insert_policy" ON public.categories
  FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "categories_update_policy" ON public.categories;
CREATE POLICY "categories_update_policy" ON public.categories
  FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "categories_delete_policy" ON public.categories;
CREATE POLICY "categories_delete_policy" ON public.categories
  FOR DELETE TO public USING (true);

DROP POLICY IF EXISTS "skills_insert_policy" ON public.skills;
CREATE POLICY "skills_insert_policy" ON public.skills
  FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "skills_update_policy" ON public.skills;
CREATE POLICY "skills_update_policy" ON public.skills
  FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "skills_delete_policy" ON public.skills;
CREATE POLICY "skills_delete_policy" ON public.skills
  FOR DELETE TO public USING (true);

-- 7. DEFAULT SEED DATA (If table is empty)
DO $$
DECLARE
  v_count INT;
  v_cat_elec UUID;
  v_cat_plumb UUID;
  v_cat_carp UUID;
  v_cat_hvac UUID;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.categories;
  IF v_count = 0 THEN
    -- Electrical
    INSERT INTO public.categories (name, slug, icon, description, base_fare, platform_fee_percent, display_order, active_workers_count, base_charge_suggestions)
    VALUES ('Electrical', 'electrical', 'Zap', 'Domestic wiring, distribution box circuit breakers, heavy appliances and inverter systems.', 199.00, 15.00, 1, 42, '{"diagnostic_visit": 199, "min_hourly_rate": 350, "emergency_surcharge": 150}'::jsonb)
    RETURNING id INTO v_cat_elec;

    INSERT INTO public.skills (category_id, code, name, description, base_hourly_rate, is_active) VALUES
      (v_cat_elec, 'ELEC-MCB', 'MCB & Fuse Box Troubleshooting', 'Diagnose short circuits, replace burnt 16A/32A breakers and neutral busbars.', 350.00, true),
      (v_cat_elec, 'ELEC-WIRE', 'Concealed Wiring & Inverter Setup', 'Conduit wire pulling, pure sinewave inverter wiring and load balancing.', 400.00, true),
      (v_cat_elec, 'ELEC-FANCY', 'Chandelier & Smart Dimmer Fitting', 'Ceiling anchor suspension, crystal assembly, and WiFi smart dimmer synchronization.', 450.00, true),
      (v_cat_elec, 'ELEC-SWT', 'Modular Switchboard & Socket Replacement', 'Roma/Legrand modular plate replacement, earthing test and 16A power socket setup.', 300.00, true);

    -- Plumbing
    INSERT INTO public.categories (name, slug, icon, description, base_fare, platform_fee_percent, display_order, active_workers_count, base_charge_suggestions)
    VALUES ('Plumbing', 'plumbing', 'Droplets', 'High pressure leakages, bathroom diverters, sanitaryware and water storage pumps.', 199.00, 15.00, 2, 36, '{"diagnostic_visit": 199, "min_hourly_rate": 300, "emergency_surcharge": 150}'::jsonb)
    RETURNING id INTO v_cat_plumb;

    INSERT INTO public.skills (category_id, code, name, description, base_hourly_rate, is_active) VALUES
      (v_cat_plumb, 'PLUMB-LEAK', 'Concealed Pipe Leakage & Wall Grouting', 'Acoustic detection, tile incision and CPVC solvent weld repairs.', 350.00, true),
      (v_cat_plumb, 'PLUMB-DIV', 'Diverter & Shower Valve Installation', 'Jaquar / Kohler 4-way brass diverter cartridge replacement and pressure calibration.', 450.00, true),
      (v_cat_plumb, 'PLUMB-PUMP', 'Pressure Booster & Submersible Pump Service', 'Pressure vessel membrane charging, pressure switch tuning and priming.', 500.00, true),
      (v_cat_plumb, 'PLUMB-DRAIN', 'Clogged Drainage & Sewer Line Snaking', 'Motorized drain auger rooting, grease trap clearance and P-trap flushing.', 380.00, true);

    -- Carpentry
    INSERT INTO public.categories (name, slug, icon, description, base_fare, platform_fee_percent, display_order, active_workers_count, base_charge_suggestions)
    VALUES ('Carpentry', 'carpentry', 'Hammer', 'Modular furniture assembly, hydraulic soft-close hinges, door locks and polishing.', 249.00, 15.00, 3, 28, '{"diagnostic_visit": 249, "min_hourly_rate": 350, "emergency_surcharge": 150}'::jsonb)
    RETURNING id INTO v_cat_carp;

    INSERT INTO public.skills (category_id, code, name, description, base_hourly_rate, is_active) VALUES
      (v_cat_carp, 'CARP-HINGE', 'Hydraulic Soft-Close Hinge Fitting', 'Hettich/Ebco 35mm hinge cup routing, damping tension alignment and flap stays.', 300.00, true),
      (v_cat_carp, 'CARP-LOCK', 'Smart Digital & Mortise Lock Installation', 'Yale/Godrej biometric deadbolt chiseling, strike plate alignment and emergency cylinder keying.', 450.00, true),
      (v_cat_carp, 'CARP-MOD', 'Modular Bed & Wardrobe Assembly', 'Minifix cam and bolt assembly, drawer runner leveling and plywood reinforcement.', 550.00, true);

    -- HVAC
    INSERT INTO public.categories (name, slug, icon, description, base_fare, platform_fee_percent, display_order, active_workers_count, base_charge_suggestions)
    VALUES ('HVAC & Air Conditioning', 'hvac-ac', 'Wind', 'Split and inverter AC installations, deep foam wash, gas leak rectification and PCB.', 299.00, 15.00, 4, 31, '{"diagnostic_visit": 299, "min_hourly_rate": 450, "emergency_surcharge": 200}'::jsonb)
    RETURNING id INTO v_cat_hvac;

    INSERT INTO public.skills (category_id, code, name, description, base_hourly_rate, is_active) VALUES
      (v_cat_hvac, 'AC-DEEP', 'Inverter Split AC Jet Pump Foam Cleaning', 'High pressure indoor/outdoor coil washing, drain pan sanitization, and temperature delta check.', 499.00, true),
      (v_cat_hvac, 'AC-GAS', 'R32 / R410a Refrigerant Gas Charging', 'Nitrogen pressure leak test, micron level vacuuming, and factory weight gas top-up.', 850.00, true),
      (v_cat_hvac, 'AC-PCB', 'Inverter Outdoor Inverter PCB Repair', 'Bridge rectifier, IGBT gate driver inspection and communication error E1/E6 debug.', 750.00, true);
  END IF;
END $$;
