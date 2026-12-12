/*
# Health-First Food Platform - initial schema + seed data

1. New Tables (single-tenant, no sign-in)
- `health_profiles`  - household health profiles (Infant, Pregnancy, Diabetes, High BP, Low BP, Kidney, Allergies, General)
- `meals`             - sample meals with organic verification, hygiene, allergens, pregnancy safety flags, nutrition, traceability farm/FPO data
- `restaurants`       - Eat & Buy partner restaurants with verified organic status and hygiene ratings
- `kitchen_items`     - user's saved grocery/leftover inventory with expiry timestamps
- `cart_items`        - current cart
- `orders`            - live order with 4-stage tracker state, hot/cold separation, sealed bag photo
- `split_ratings`     - 3-axis delivery ratings (taste, organic trust, packaging)
- `scan_history`      - saved scans
- `flag_reports`      - user-flagged restaurant concerns
- `doctor_notes`      - pregnancy mode pinned OB-GYN notes

2. Columns (key ones)
- meals: verdict (safe/caution/avoid), price, rating, prep minutes, is_organic_verified, organic_claim_only,
  allergens (text[]), tags (text[]: diabetes_safe, low_bp_safe, high_bp_safe, kidney_safe, iron_folate, calcium_protein, gentle_nausea),
  risky_for_pregnancy, risky_reason, ingredients (text), nutrition jsonb, farm_name, farm_location, harvest_date,
  stock (int), image_url, description
- restaurants: hygiene_rating numeric, hygiene_valid_until date, organic_status (verified/claim_only/none), flagged bool
- orders: stage int 1-4, hot_cold_verified bool, sealed_photo_url text

3. Security
- RLS enabled on every table, policies TO anon, authenticated (no sign-in; intentionally shared demo data)
- CRUD grants to anon + authenticated per table
*/

CREATE TABLE IF NOT EXISTS health_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL,
  allergies text[] NOT NULL DEFAULT '{}',
  trimester text,
  craving_mode text,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS meals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL,
  rating numeric NOT NULL,
  prep_minutes int NOT NULL,
  verdict text NOT NULL,
  verdict_reason text NOT NULL,
  is_organic_verified boolean NOT NULL DEFAULT false,
  organic_claim_only boolean NOT NULL DEFAULT false,
  allergens text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  risky_for_pregnancy boolean NOT NULL DEFAULT false,
  risky_reason text,
  ingredients text NOT NULL DEFAULT '',
  nutrition jsonb NOT NULL DEFAULT '{}',
  farm_name text,
  farm_location text,
  harvest_date date,
  stock int NOT NULL DEFAULT 20,
  image_url text NOT NULL,
  restaurant_name text NOT NULL,
  category text NOT NULL DEFAULT 'meal',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cuisine text NOT NULL,
  hygiene_rating numeric NOT NULL,
  hygiene_valid_until date NOT NULL,
  organic_status text NOT NULL DEFAULT 'none',
  flagged boolean NOT NULL DEFAULT false,
  image_url text NOT NULL,
  location text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kitchen_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'grocery',
  expires_at timestamptz NOT NULL,
  total_shelf_hours int NOT NULL DEFAULT 72,
  added_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id uuid REFERENCES meals(id) ON DELETE CASCADE,
  qty int NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_name text NOT NULL,
  stage int NOT NULL DEFAULT 1,
  hot_cold_verified boolean NOT NULL DEFAULT true,
  sealed_photo_url text,
  placed_at timestamptz DEFAULT now(),
  rated_taste int,
  rated_trust int,
  rated_packaging int
);

CREATE TABLE IF NOT EXISTS split_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  taste int NOT NULL,
  trust int NOT NULL,
  packaging int NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scan_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  product_name text NOT NULL,
  verdict text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS flag_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_name text NOT NULL,
  issue text NOT NULL,
  detail text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS doctor_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE health_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE split_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE flag_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON health_profiles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON meals TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON restaurants TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON kitchen_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON cart_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON split_ratings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON scan_history TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON flag_reports TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON doctor_notes TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_health_profiles" ON health_profiles;
CREATE POLICY "public_read_health_profiles" ON health_profiles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_health_profiles" ON health_profiles;
CREATE POLICY "public_write_health_profiles" ON health_profiles FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_health_profiles" ON health_profiles;
CREATE POLICY "public_update_health_profiles" ON health_profiles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_health_profiles" ON health_profiles;
CREATE POLICY "public_delete_health_profiles" ON health_profiles FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_meals" ON meals;
CREATE POLICY "public_read_meals" ON meals FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_meals" ON meals;
CREATE POLICY "public_write_meals" ON meals FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_meals" ON meals;
CREATE POLICY "public_update_meals" ON meals FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_meals" ON meals;
CREATE POLICY "public_delete_meals" ON meals FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_restaurants" ON restaurants;
CREATE POLICY "public_read_restaurants" ON restaurants FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_restaurants" ON restaurants;
CREATE POLICY "public_write_restaurants" ON restaurants FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_restaurants" ON restaurants;
CREATE POLICY "public_update_restaurants" ON restaurants FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_restaurants" ON restaurants;
CREATE POLICY "public_delete_restaurants" ON restaurants FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_kitchen" ON kitchen_items;
CREATE POLICY "public_read_kitchen" ON kitchen_items FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_kitchen" ON kitchen_items;
CREATE POLICY "public_write_kitchen" ON kitchen_items FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_kitchen" ON kitchen_items;
CREATE POLICY "public_update_kitchen" ON kitchen_items FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_kitchen" ON kitchen_items;
CREATE POLICY "public_delete_kitchen" ON kitchen_items FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_cart" ON cart_items;
CREATE POLICY "public_read_cart" ON cart_items FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_cart" ON cart_items;
CREATE POLICY "public_write_cart" ON cart_items FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_cart" ON cart_items;
CREATE POLICY "public_update_cart" ON cart_items FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_cart" ON cart_items;
CREATE POLICY "public_delete_cart" ON cart_items FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_orders" ON orders;
CREATE POLICY "public_read_orders" ON orders FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_orders" ON orders;
CREATE POLICY "public_write_orders" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_orders" ON orders;
CREATE POLICY "public_update_orders" ON orders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_orders" ON orders;
CREATE POLICY "public_delete_orders" ON orders FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_ratings" ON split_ratings;
CREATE POLICY "public_read_ratings" ON split_ratings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_ratings" ON split_ratings;
CREATE POLICY "public_write_ratings" ON split_ratings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_ratings" ON split_ratings;
CREATE POLICY "public_update_ratings" ON split_ratings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_ratings" ON split_ratings;
CREATE POLICY "public_delete_ratings" ON split_ratings FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_scans" ON scan_history;
CREATE POLICY "public_read_scans" ON scan_history FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_scans" ON scan_history;
CREATE POLICY "public_write_scans" ON scan_history FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_scans" ON scan_history;
CREATE POLICY "public_update_scans" ON scan_history FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_scans" ON scan_history;
CREATE POLICY "public_delete_scans" ON scan_history FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_flags" ON flag_reports;
CREATE POLICY "public_read_flags" ON flag_reports FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_flags" ON flag_reports;
CREATE POLICY "public_write_flags" ON flag_reports FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_flags" ON flag_reports;
CREATE POLICY "public_update_flags" ON flag_reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_flags" ON flag_reports;
CREATE POLICY "public_delete_flags" ON flag_reports FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_notes" ON doctor_notes;
CREATE POLICY "public_read_notes" ON doctor_notes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_notes" ON doctor_notes;
CREATE POLICY "public_write_notes" ON doctor_notes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_notes" ON doctor_notes;
CREATE POLICY "public_update_notes" ON doctor_notes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_notes" ON doctor_notes;
CREATE POLICY "public_delete_notes" ON doctor_notes FOR DELETE TO anon, authenticated USING (true);
