import type { PublicEbook } from "@/types/ebook";

/** Solo para capturas locales cuando Supabase aún no tiene e-books publicados. */
export const DEMO_EBOOKS: PublicEbook[] = [
  {
    id: 1,
    slug: "ebook-wedding-cake",
    title: "EBOOK Wedding Cake",
    description:
      "Guía completa para tortas de matrimonio: bases firmes, buttercream elegante, montaje en pisos y decoración atemporal. Incluye recetas probadas en pastelería profesional y tips de Dulces Antojos, Santiago.",
    cover_url: "/og-image.jpeg",
    price_clp: 30000,
    promo_price_clp: 25000,
    promo_ends_at: "2026-12-31T23:59:59-03:00",
    price_usd: 30,
    external_usd_url: null,
    sort_order: 1,
  },
];