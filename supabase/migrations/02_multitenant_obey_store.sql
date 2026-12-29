-- ==========================================
-- OBEY STORE - MULTI-TENANT MIGRATION
-- ==========================================
-- Adds a `stores` table and scopes existing tables by `store_id`
-- so each business gets its own subdomain: <slug>.obeystore.com

CREATE TABLE IF NOT EXISTS public.stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id TEXT NOT NULL,                 -- Clerk User ID
    slug TEXT UNIQUE NOT NULL,              -- Subdomain slug (e.g. "bhetthy")
    name TEXT NOT NULL,                     -- Business display name
    tagline TEXT,
    logo_url TEXT,
    primary_color TEXT NOT NULL DEFAULT '#111827',
    whatsapp_number TEXT,
    email TEXT,
    currency TEXT NOT NULL DEFAULT 'NGN',
    template_id TEXT NOT NULL DEFAULT 'bhetthy',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON public.stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON public.stores(slug);

-- Add store_id to existing tenant-scoped tables
ALTER TABLE public.admins      ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.categories  ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.products    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.customers   ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.orders      ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.hero_slides ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.settings       ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;
ALTER TABLE public.discount_codes ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE;

-- Indexes for fast per-store lookups
CREATE INDEX IF NOT EXISTS idx_admins_store_id         ON public.admins(store_id);
CREATE INDEX IF NOT EXISTS idx_categories_store_id     ON public.categories(store_id);
CREATE INDEX IF NOT EXISTS idx_products_store_id       ON public.products(store_id);
CREATE INDEX IF NOT EXISTS idx_customers_store_id      ON public.customers(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_store_id         ON public.orders(store_id);
CREATE INDEX IF NOT EXISTS idx_hero_slides_store_id    ON public.hero_slides(store_id);
CREATE INDEX IF NOT EXISTS idx_settings_store_id       ON public.settings(store_id);
CREATE INDEX IF NOT EXISTS idx_discount_codes_store_id ON public.discount_codes(store_id);

-- Replace global unique constraints on slugs/codes with per-store unique constraints
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_slug_key;
ALTER TABLE public.categories ADD CONSTRAINT categories_store_slug_unique UNIQUE (store_id, slug);

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_slug_key;
ALTER TABLE public.products ADD CONSTRAINT products_store_slug_unique UNIQUE (store_id, slug);

ALTER TABLE public.discount_codes DROP CONSTRAINT IF EXISTS discount_codes_code_key;
ALTER TABLE public.discount_codes ADD CONSTRAINT discount_codes_store_code_unique UNIQUE (store_id, code);
