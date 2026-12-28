import type { PublicEbook } from "@/types/ebook";

const SANTIAGO_TZ = "America/Santiago";

export function isPromoActive(
  ebook: Pick<PublicEbook, "promo_price_clp" | "promo_ends_at">,
  now: Date = new Date()
): boolean {
  if (ebook.promo_price_clp == null || ebook.promo_price_clp <= 0) return false;
  if (!ebook.promo_ends_at) return true;
  const ends = new Date(ebook.promo_ends_at);
  return !Number.isNaN(ends.getTime()) && now.getTime() <= ends.getTime();
}

export function getEffectivePriceClp(
  ebook: Pick<PublicEbook, "price_clp" | "promo_price_clp" | "promo_ends_at">,
  now: Date = new Date()
): number {
  if (isPromoActive(ebook, now)) return ebook.promo_price_clp!;
  return ebook.price_clp;
}

export function formatPromoEndBadge(
  promoEndsAt: string | null,
  now: Date = new Date()
): string | null {
  if (!promoEndsAt) return "Precio promocional por tiempo limitado";
  const ends = new Date(promoEndsAt);
  if (Number.isNaN(ends.getTime()) || now.getTime() > ends.getTime()) return null;

  const label = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    timeZone: SANTIAGO_TZ,
  }).format(ends);

  return `Precio promocional hasta el ${label}`;
}

/** Badge corto para tarjetas (no tapa la portada). */
export function formatCompactPromoBadge(
  promoEndsAt: string | null,
  now: Date = new Date()
): string | null {
  if (!promoEndsAt) return "PROMO";
  const ends = new Date(promoEndsAt);
  if (Number.isNaN(ends.getTime()) || now.getTime() > ends.getTime()) return null;

  const parts = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    timeZone: SANTIAGO_TZ,
  }).formatToParts(ends);
  const day = parts.find((p) => p.type === "day")?.value;
  const month = parts.find((p) => p.type === "month")?.value?.replace(/\.$/, "");
  if (day && month) {
    return `PROMO HASTA ${day} ${month.toUpperCase()}`;
  }
  return "PROMO";
}

export function slugifyTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}