-- Obey Store: Neon Serverless Postgres performance indexes
-- Run this once in the Neon SQL Editor (safe to re-run due to IF NOT EXISTS).

-- Tenant lookup for middleware / storefront / admin
CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores (slug);
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores (owner_id);

-- Settings lookup by (store_id, key)
CREATE INDEX IF NOT EXISTS idx_settings_store_key ON settings (store_id, key);

-- Categories lookup by store
CREATE INDEX IF NOT EXISTS idx_categories_store_id ON categories (store_id);

-- Products listing & newest-first sorting per store
CREATE INDEX IF NOT EXISTS idx_products_store_created ON products (store_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_store_slug ON products (store_id, slug);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);

-- Product images lookup (primary image first)
CREATE INDEX IF NOT EXISTS idx_product_images_product_primary ON product_images (product_id, is_primary DESC);

-- Orders lookup per store
CREATE INDEX IF NOT EXISTS idx_orders_store_created ON orders (store_id, created_at DESC);
