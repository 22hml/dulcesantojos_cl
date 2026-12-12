-- Experiencia wow — etapas 1–3 (NO ejecutar en producción sin revisión del dueño)
-- Aplicar en Supabase SQL Editor o `supabase db push` en entorno de staging.

-- ── Config key-value (valores EJEMPLO seed) ──
CREATE TABLE IF NOT EXISTS experiencia_config (
  key TEXT PRIMARY KEY,
  value_numeric INTEGER NOT NULL,
  is_ejemplo BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO experiencia_config (key, value_numeric, is_ejemplo, notes) VALUES
  ('lead_time_days_min', 3, true, 'EJEMPLO: días mínimos antes de entrega torta'),
  ('daily_cake_capacity', 8, true, 'EJEMPLO: máx pedidos torta por día'),
  ('deposit_percent', 40, true, 'EJEMPLO: % abono Mercado Pago'),
  ('print_surcharge_clp', 12000, true, 'EJEMPLO: recargo impresión comestible'),
  ('volume_discount_3_pct', 3, true, 'EJEMPLO: descuento desde 3 packs cajas'),
  ('volume_discount_5_pct', 5, true, 'EJEMPLO: descuento desde 5 packs cajas'),
  ('wholesale_tier_10_pct', 8, true, 'EJEMPLO: descuento mayorista qty>=10'),
  ('wholesale_tier_25_pct', 12, true, 'EJEMPLO: descuento mayorista qty>=25')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE experiencia_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "experiencia_config_public_read"
  ON experiencia_config FOR SELECT USING (true);

-- ── Pedidos: campos experiencia ──
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_kind TEXT DEFAULT 'standard';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_date DATE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS cake_config JSONB;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS line_meta JSONB;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS deposit_amount INTEGER;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS balance_due INTEGER;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_quote INTEGER;

-- ── Cuentas mayoristas ──
CREATE TABLE IF NOT EXISTS wholesale_accounts (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  rut TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  access_code TEXT,
  auth_user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  approved_by TEXT
);

ALTER TABLE wholesale_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wholesale_accounts_insert_register"
  ON wholesale_accounts FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY "wholesale_accounts_select_own"
  ON wholesale_accounts FOR SELECT
  USING (auth.uid() IS NOT NULL AND auth_user_id = auth.uid());

-- ── Capacidad tortas por fecha ──
CREATE OR REPLACE FUNCTION count_cake_orders_for_date(p_date DATE)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER FROM orders
  WHERE delivery_date = p_date
    AND order_kind IN ('cake_deposit', 'cake')
    AND status IN ('pending', 'paid', 'preparing', 'sent', 'done');
$$;

GRANT EXECUTE ON FUNCTION count_cake_orders_for_date(DATE) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION is_cake_date_available(p_date DATE)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cap INTEGER;
  used INTEGER;
BEGIN
  SELECT value_numeric INTO cap FROM experiencia_config WHERE key = 'daily_cake_capacity';
  IF cap IS NULL THEN cap := 8; END IF;
  used := count_cake_orders_for_date(p_date);
  RETURN used < cap;
END;
$$;

GRANT EXECUTE ON FUNCTION is_cake_date_available(DATE) TO anon, authenticated, service_role;

-- ── Checkout torta con abono (servidor / service_role) ──
CREATE OR REPLACE FUNCTION create_cake_deposit_order(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT,
  p_delivery_type TEXT,
  p_address TEXT,
  p_comuna TEXT,
  p_delivery_date DATE,
  p_total_quote INTEGER,
  p_deposit_amount INTEGER,
  p_balance_due INTEGER,
  p_cake_config JSONB,
  p_observaciones TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id INTEGER;
  items JSONB;
BEGIN
  IF NOT is_cake_date_available(p_delivery_date) THEN
    RAISE EXCEPTION 'capacity_exceeded';
  END IF;

  items := jsonb_build_array(jsonb_build_object(
    'id', 0,
    'name', 'Torta a pedido (abono)',
    'qty', 1,
    'price', p_deposit_amount
  ));

  INSERT INTO orders (
    status, order_kind, delivery_type, address, comuna,
    customer_name, customer_phone, customer_email, observaciones,
    subtotal, delivery_cost, total, total_quote, deposit_amount, balance_due,
    delivery_date, cake_config, items
  ) VALUES (
    'pending', 'cake_deposit', p_delivery_type, p_address, p_comuna,
    p_customer_name, p_customer_phone, p_customer_email, p_observaciones,
    p_deposit_amount, 0, p_deposit_amount, p_total_quote, p_deposit_amount, p_balance_due,
    p_delivery_date, p_cake_config, items
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

GRANT EXECUTE ON FUNCTION create_cake_deposit_order TO service_role;

-- Storage: carpeta pedidos (subir vía service_role desde API)
-- Crear política en storage-products si bucket 'products' existe:
-- INSERT policy para service_role en path 'pedidos/*'