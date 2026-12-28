"use client";

import Image from "next/image";
import { useState } from "react";
import { formatCLP } from "@/lib/format";
import {
  formatPromoEndBadge,
  getEffectivePriceClp,
  isPromoActive,
} from "@/lib/ebook-pricing";
import { buildEbookUsdWhatsAppUrl } from "@/lib/ebook-whatsapp";
import type { PublicEbook } from "@/types/ebook";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import EbookCheckoutModal from "@/components/ebooks/EbookCheckoutModal";

type Props = {
  ebook: PublicEbook;
  itemBadge?: string | null;
};

export default function EbookCard({ ebook, itemBadge }: Props) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const price = getEffectivePriceClp(ebook);
  const promoOn = isPromoActive(ebook);
  const promoBadge = promoOn ? formatPromoEndBadge(ebook.promo_ends_at) : null;
  const badge = itemBadge?.trim() || promoBadge;
  const usdUrl =
    ebook.external_usd_url?.trim() ||
    (ebook.price_usd != null
      ? buildEbookUsdWhatsAppUrl(ebook.title, Number(ebook.price_usd))
      : null);

  return (
    <>
      <article className="group bg-card transition-colors hover:bg-card2">
        <div
          className="relative h-[180px] overflow-hidden sm:h-[220px]"
          style={{
            background: `linear-gradient(145deg, var(--img-gradient-from), var(--img-gradient-to))`,
          }}
        >
          {ebook.cover_url ? (
            <Image
              src={ebook.cover_url}
              alt={ebook.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 100vw, 33vw"
              unoptimized={!isSupabaseStorageUrl(ebook.cover_url)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[5rem]">
              📖
            </div>
          )}

          <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-theme-card/90 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-gold">
            E-book
          </span>
          {badge && (
            <span className="pointer-events-none absolute right-3 top-3 max-w-[70%] rounded-sm bg-gold px-2.5 py-1 text-[0.62rem] font-bold uppercase leading-snug tracking-wider text-black">
              {badge}
            </span>
          )}
        </div>

        <div className="p-6 pb-7">
          <p className="mb-1.5 text-[0.65rem] font-medium uppercase tracking-[0.15em] text-gold-dark">
            Digital
          </p>
          <h3 className="font-bebas text-[1.45rem] leading-none tracking-wide text-theme">
            {ebook.title}
          </h3>
          {ebook.description && (
            <p className="mt-2 line-clamp-3 text-[0.82rem] font-light leading-relaxed text-gray">
              {ebook.description}
            </p>
          )}
          <div className="mt-5">
            <p className="text-[0.62rem] uppercase tracking-wider text-gray">
              Precio
            </p>
            {promoOn && ebook.price_clp > price && (
              <p className="font-outfit text-[0.72rem] text-gray line-through">
                {formatCLP(ebook.price_clp)}
              </p>
            )}
            <p className="font-bebas text-[1.75rem] leading-none text-gold">
              {formatCLP(price)}
            </p>
            {ebook.price_usd != null && (
              <p className="text-[0.68rem] text-gray">
                USD ${Number(ebook.price_usd).toFixed(0)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="mt-4 w-full rounded-sm border border-gold/30 bg-transparent py-3 font-outfit text-[0.78rem] font-semibold uppercase tracking-widest text-gold transition hover:border-gold hover:bg-gold hover:text-black"
          >
            Comprar · Mercado Pago
          </button>
          {ebook.price_usd != null && usdUrl && (
            <a
              href={usdUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block w-full rounded-sm border border-theme py-2 text-center font-outfit text-[0.68rem] font-semibold uppercase tracking-wide text-theme-muted transition hover:border-gold hover:text-gold"
            >
              Fuera de Chile · USD
            </a>
          )}
        </div>
      </article>

      {checkoutOpen && (
        <EbookCheckoutModal
          ebook={ebook}
          priceClp={price}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </>
  );
}