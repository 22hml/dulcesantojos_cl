-- E-books digitales + pedidos (Dulces Antojos)
-- Ejecutar en Supabase SQL Editor (no aplicar automáticamente a producción desde CI)

-- ─── Tablas ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS ebooks (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  cover_url text,
  pdf_path text,
  price_clp integer NOT NULL CHECK (price_clp >= 0),
  promo_price_clp integer CHECK (promo_price_clp IS NULL OR promo_price_clp >= 0),
  promo_ends_at timestamptz,
  price_usd numeric(10, 2) CHECK (price_usd IS NULL OR price_usd >= 0),
  external_usd_url text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ebooks_active_sort_idx
  ON ebooks (active, sort_order, id);

CREATE TABLE IF NOT EXISTS ebook_orders (
  id serial PRIMARY KEY,
  ebook_id integer NOT NULL REFERENCES ebooks (id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  amount_clp integer NOT NULL CHECK (amount_clp >= 0),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'cancelled')),
  mp_preference_id text,
  mp_payment_id text,
  delivery_status text
    CHECK (
      delivery_status IS NULL
      OR delivery_status IN ('sending', 'sent', 'failed')
    ),
  pdf_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ebook_orders_mp_payment_id_uidx
  ON ebook_orders (mp_payment_id)
  WHERE mp_payment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS ebook_orders_ebook_id_idx ON ebook_orders (ebook_id);
CREATE INDEX IF NOT EXISTS ebook_orders_status_idx ON ebook_orders (status);

-- Vista pública sin ruta del PDF
CREATE OR REPLACE VIEW public_ebooks AS
SELECT
  id,
  slug,
  title,
  description,
  cover_url,
  price_clp,
  promo_price_clp,
  promo_ends_at,
  price_usd,
  external_usd_url,
  sort_order
FROM ebooks
WHERE active = true;

GRANT SELECT ON public_ebooks TO anon, authenticated;

-- ─── RLS ──────────────────────────────────────────────────────────────────────

ALTER TABLE ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ebook_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ebooks_public_read_active" ON ebooks;
CREATE POLICY "ebooks_public_read_active"
  ON ebooks FOR SELECT
  TO anon, authenticated
  USING (active = true);

DROP POLICY IF EXISTS "ebooks_service_all" ON ebooks;
CREATE POLICY "ebooks_service_all"
  ON ebooks FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "ebook_orders_service_all" ON ebook_orders;
CREATE POLICY "ebook_orders_service_all"
  ON ebook_orders FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Sin políticas SELECT para anon en ebook_orders ni pdf_path expuesto en API pública

-- ─── Funciones de pago y entrega ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION mark_ebook_order_paid(
  p_order_id integer,
  p_payment_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated integer;
BEGIN
  IF EXISTS (
    SELECT 1 FROM ebook_orders
    WHERE mp_payment_id = p_payment_id AND status = 'paid'
  ) THEN
    RETURN false;
  END IF;

  UPDATE ebook_orders
  SET
    status = 'paid',
    mp_payment_id = p_payment_id,
    updated_at = now()
  WHERE id = p_order_id AND status = 'pending';

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

CREATE OR REPLACE FUNCTION claim_ebook_pdf_delivery(
  p_order_id integer,
  p_force boolean DEFAULT false
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated integer;
BEGIN
  IF p_force THEN
    UPDATE ebook_orders
    SET delivery_status = 'sending', updated_at = now()
    WHERE id = p_order_id AND status = 'paid';
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN v_updated > 0;
  END IF;

  UPDATE ebook_orders
  SET delivery_status = 'sending', updated_at = now()
  WHERE id = p_order_id
    AND status = 'paid'
  AND (
    delivery_status IS NULL
    OR delivery_status = 'failed'
  )
  AND pdf_sent_at IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

CREATE OR REPLACE FUNCTION complete_ebook_pdf_delivery(
  p_order_id integer,
  p_success boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_success THEN
    UPDATE ebook_orders
    SET
      delivery_status = 'sent',
      pdf_sent_at = now(),
      updated_at = now()
    WHERE id = p_order_id;
  ELSE
    UPDATE ebook_orders
    SET
      delivery_status = 'failed',
      updated_at = now()
    WHERE id = p_order_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION mark_ebook_order_paid(integer, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION claim_ebook_pdf_delivery(integer, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION complete_ebook_pdf_delivery(integer, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION mark_ebook_order_paid(integer, text) TO service_role;
GRANT EXECUTE ON FUNCTION claim_ebook_pdf_delivery(integer, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION complete_ebook_pdf_delivery(integer, boolean) TO service_role;

-- ─── Storage: bucket privado ebooks-private ─────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ebooks-private',
  'ebooks-private',
  false,
  104857600,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 104857600,
  allowed_mime_types = ARRAY['application/pdf'];

DROP POLICY IF EXISTS "ebooks private service read" ON storage.objects;
CREATE POLICY "ebooks private service read"
  ON storage.objects FOR SELECT
  TO service_role
  USING (bucket_id = 'ebooks-private');

DROP POLICY IF EXISTS "ebooks private service write" ON storage.objects;
CREATE POLICY "ebooks private service write"
  ON storage.objects FOR INSERT
  TO service_role
  WITH CHECK (bucket_id = 'ebooks-private');

DROP POLICY IF EXISTS "ebooks private service update" ON storage.objects;
CREATE POLICY "ebooks private service update"
  ON storage.objects FOR UPDATE
  TO service_role
  USING (bucket_id = 'ebooks-private');

DROP POLICY IF EXISTS "ebooks private service delete" ON storage.objects;
CREATE POLICY "ebooks private service delete"
  ON storage.objects FOR DELETE
  TO service_role
  USING (bucket_id = 'ebooks-private');

-- ─── Sección destacada en home (admin) ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS home_featured_section (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT false,
  badge text,
  title text NOT NULL DEFAULT 'Destacados',
  subtitle text,
  show_image boolean NOT NULL DEFAULT true,
  show_description boolean NOT NULL DEFAULT true,
  show_price boolean NOT NULL DEFAULT true,
  show_badge boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO home_featured_section (id, enabled, badge, title, subtitle)
VALUES (
  1,
  false,
  'PROMOCIÓN',
  'Promociones en Dulces Antojos',
  'Productos y e-books seleccionados por nuestro equipo.'
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS home_featured_items (
  id serial PRIMARY KEY,
  item_type text NOT NULL CHECK (item_type IN ('product', 'ebook')),
  product_id integer REFERENCES products (id) ON DELETE CASCADE,
  ebook_id integer REFERENCES ebooks (id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  item_badge text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT home_featured_items_target_chk CHECK (
    (item_type = 'product' AND product_id IS NOT NULL AND ebook_id IS NULL)
    OR (item_type = 'ebook' AND ebook_id IS NOT NULL AND product_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS home_featured_items_sort_idx
  ON home_featured_items (sort_order, id);

ALTER TABLE home_featured_section ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_featured_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "home_featured_section_public" ON home_featured_section;
CREATE POLICY "home_featured_section_public"
  ON home_featured_section FOR SELECT
  TO anon, authenticated
  USING (enabled = true);

DROP POLICY IF EXISTS "home_featured_section_service" ON home_featured_section;
CREATE POLICY "home_featured_section_service"
  ON home_featured_section FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "home_featured_items_public" ON home_featured_items;
CREATE POLICY "home_featured_items_public"
  ON home_featured_items FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM home_featured_section s
      WHERE s.id = 1 AND s.enabled = true
    )
  );

DROP POLICY IF EXISTS "home_featured_items_service" ON home_featured_items;
CREATE POLICY "home_featured_items_service"
  ON home_featured_items FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);