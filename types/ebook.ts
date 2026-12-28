export type PublicEbook = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  price_clp: number;
  promo_price_clp: number | null;
  promo_ends_at: string | null;
  price_usd: number | null;
  external_usd_url: string | null;
  sort_order: number;
  /** Vista pública: indica si hay PDF en storage privado (sin exponer ruta). */
  has_pdf?: boolean;
};

export type Ebook = PublicEbook & {
  pdf_path: string | null;
  active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type EbookOrderStatus = "pending" | "paid" | "cancelled";
export type EbookDeliveryStatus = "sending" | "sent" | "failed" | null;

export type EbookOrder = {
  id: number;
  ebook_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  amount_clp: number;
  status: EbookOrderStatus;
  mp_preference_id: string | null;
  mp_payment_id: string | null;
  delivery_status: EbookDeliveryStatus;
  pdf_sent_at: string | null;
  created_at: string;
  updated_at?: string;
  ebook?: Pick<Ebook, "id" | "title" | "slug" | "cover_url">;
};