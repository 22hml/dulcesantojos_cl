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
};

export default function EbookCard({ ebook }: Props) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const price = getEffectivePriceClp(ebook);
  const promoOn = isPromoActive(ebook);
  const promoBadge = promoOn ? formatPromoEndBadge(ebook.promo_ends_at) : null;
  const usdUrl =
    ebook.external_usd_url?.trim() ||
    (ebook.price_usd != null
      ? buildEbookUsdWhatsAppUrl(ebook.title, Number(ebook.price_usd))
      : null);

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-xl border border-gold/25 bg-theme-card shadow-[0_0_0_1px_rgba(201,162,39,0.08)]">
        <div className="relative aspect-[4/5] w-full bg-theme-elevated sm:aspect-[3/4]">
          {ebook.cover_url ? (
            <Image
              src={ebook.cover_url}
              alt={ebook.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 400px"
              unoptimized={!isSupabaseStorageUrl(ebook.cover_url)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl text-gold/40">
              📖
            </div>
          )}
          {promoBadge && (
            <span className="absolute left-3 top-3 max-w-[85%] rounded-md bg-gold px-2.5 py-1 text-[0.65rem] font-semibold uppercase leading-snug tracking-wide text-black">
              {promoBadge}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h2 className="font-bebas text-2xl tracking-wide text-theme">
            {ebook.title}
          </h2>
          {ebook.description && (
            <p className="mt-2 flex-1 whitespace-pre-line text-sm leading-relaxed text-theme-muted">
              {ebook.description}
            </p>
          )}
          <div className="mt-5 space-y-1">
            <p className="font-bebas text-2xl text-gold">
              {formatCLP(price)}
              {promoOn && ebook.price_clp > price && (
                <span className="ml-2 text-base text-theme-muted line-through">
                  {formatCLP(ebook.price_clp)}
                </span>
              )}
            </p>
            {ebook.price_usd != null && (
              <p className="text-xs text-theme-muted">
                {formatCLP(price)} / USD ${Number(ebook.price_usd).toFixed(0)}
              </p>
            )}
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full rounded bg-gold py-3 font-outfit text-sm font-bold uppercase tracking-wide text-black transition hover:bg-gold-light"
            >
              Comprar · Mercado Pago
            </button>
            {ebook.price_usd != null && usdUrl && (
              <a
                href={usdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded border border-theme py-2.5 text-center font-outfit text-xs font-semibold uppercase tracking-wide text-theme-muted transition hover:border-gold hover:text-gold"
              >
                Fuera de Chile · USD ${Number(ebook.price_usd).toFixed(0)}
              </a>
            )}
          </div>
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