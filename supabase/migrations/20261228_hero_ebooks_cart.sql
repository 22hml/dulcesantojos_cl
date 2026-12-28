-- Hero e-books + carrito unificado (idempotente)
-- Ejecutar manualmente en Supabase si aún no está aplicado.

ALTER TABLE hero_slots
  ADD COLUMN IF NOT EXISTS ebook_id integer REFERENCES ebooks (id) ON DELETE SET NULL;

DO $$
BEGIN
  ALTER TABLE hero_slots DROP CONSTRAINT IF EXISTS hero_slots_kind_check;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

ALTER TABLE hero_slots
  ADD CONSTRAINT hero_slots_kind_check
  CHECK (kind IN ('empty', 'product', 'custom', 'ebook'));

ALTER TABLE ebook_orders
  ADD COLUMN IF NOT EXISTS shop_order_id integer REFERENCES orders (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS ebook_orders_shop_order_id_idx
  ON ebook_orders (shop_order_id)
  WHERE shop_order_id IS NOT NULL;

DROP INDEX IF EXISTS ebook_orders_mp_payment_id_uidx;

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
    WHERE id = p_order_id AND status = 'paid'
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

REVOKE ALL ON FUNCTION mark_ebook_order_paid(integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION mark_ebook_order_paid(integer, text) TO service_role;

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
  sort_order,
  (pdf_path IS NOT NULL AND pdf_path <> '') AS has_pdf
FROM ebooks
WHERE active = true;

GRANT SELECT ON public_ebooks TO anon, authenticated;