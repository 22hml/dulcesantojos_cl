import { getEffectivePriceClp } from "@/lib/ebook-pricing";
import type { PublicEbook } from "@/types/ebook";

export type EbookCartItem = {
  kind: "ebook";
  ebookId: number;
  title: string;
  cover_url: string | null;
  price_clp: number;
  promo_price_clp: number | null;
  promo_ends_at: string | null;
  qty: 1;
};

export type EbookCart = Record<number, EbookCartItem>;

export function publicEbookToCartItem(ebook: PublicEbook): EbookCartItem {
  return {
    kind: "ebook",
    ebookId: ebook.id,
    title: ebook.title,
    cover_url: ebook.cover_url,
    price_clp: ebook.price_clp,
    promo_price_clp: ebook.promo_price_clp,
    promo_ends_at: ebook.promo_ends_at,
    qty: 1,
  };
}

export function getEbookCartLinePrice(item: EbookCartItem): number {
  return getEffectivePriceClp({
    price_clp: item.price_clp,
    promo_price_clp: item.promo_price_clp,
    promo_ends_at: item.promo_ends_at,
  });
}