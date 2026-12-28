"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatCLP } from "@/lib/format";
import {
  formatCompactPromoBadge,
  getEffectivePriceClp,
  isPromoActive,
} from "@/lib/ebook-pricing";
import { buildEbookUsdWhatsAppUrl } from "@/lib/ebook-whatsapp";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import type { PublicEbook } from "@/types/ebook";
import EbookCoverModal from "@/components/ebooks/EbookCoverModal";
import EbookPdfPreviewModal from "@/components/ebooks/EbookPdfPreviewModal";

type Props = {
  ebook: PublicEbook;
  itemBadge?: string | null;
};

function ZoomIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
    </svg>
  );
}

function PdfPreviewIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M9 13h6M9 17h4" />
    </svg>
  );
}

export default function EbookCard({ ebook, itemBadge }: Props) {
  const { addEbook, ebookCart } = useCart();
  const [coverOpen, setCoverOpen] = useState(false);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [descriptionCanExpand, setDescriptionCanExpand] = useState(false);
  const descriptionRef = useRef<HTMLSpanElement>(null);

  const price = getEffectivePriceClp(ebook);
  const promoOn = isPromoActive(ebook);
  const promoBadge = promoOn ? formatCompactPromoBadge(ebook.promo_ends_at) : null;
  const badge = itemBadge?.trim() || promoBadge;
  const inCart = Boolean(ebookCart[ebook.id]);
  const usdUrl =
    ebook.external_usd_url?.trim() ||
    (ebook.price_usd != null
      ? buildEbookUsdWhatsAppUrl(ebook.title, Number(ebook.price_usd))
      : null);

  useEffect(() => {
    const el = descriptionRef.current;
    if (!el) return;
    function updateOverflow() {
      const node = descriptionRef.current;
      if (!node || descriptionOpen) return;
      setDescriptionCanExpand(node.scrollHeight > node.clientHeight + 1);
    }
    updateOverflow();
    window.addEventListener("resize", updateOverflow);
    return () => window.removeEventListener("resize", updateOverflow);
  }, [ebook.description, descriptionOpen]);

  return (
    <>
      <article className="group flex h-full flex-col bg-card transition-colors hover:bg-card2">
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
            <span className="pointer-events-none absolute right-2 top-2 max-w-[55%] truncate rounded-full bg-gold px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-black shadow-sm">
              {badge}
            </span>
          )}

          {ebook.cover_url && (
            <button
              type="button"
              onClick={() => setCoverOpen(true)}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1.5 font-outfit text-[0.65rem] font-medium text-white opacity-0 shadow-lg backdrop-blur-sm transition hover:bg-black/70 group-hover:opacity-100 max-sm:opacity-90"
              aria-label={`Ver foto de ${ebook.title}`}
            >
              <ZoomIcon />
              <span className="hidden sm:inline">Ver foto</span>
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6 pb-7">
          <p className="mb-1.5 text-[0.65rem] font-medium uppercase tracking-[0.15em] text-gold-dark">
            Digital
          </p>
          <h3 className="font-bebas text-[1.45rem] leading-none tracking-wide text-theme">
            {ebook.title}
          </h3>
          {ebook.description && (
            <button
              type="button"
              onClick={() =>
                descriptionCanExpand && setDescriptionOpen((open) => !open)
              }
              className={`mt-2 block w-full text-left ${
                descriptionCanExpand ? "cursor-pointer" : "cursor-default"
              }`}
              aria-expanded={descriptionOpen}
            >
              <span
                ref={descriptionRef}
                className={`block overflow-hidden whitespace-pre-line text-[0.82rem] font-light leading-relaxed text-gray transition-[max-height] duration-200 ${
                  descriptionOpen ? "max-h-none" : "max-h-[3.2rem]"
                }`}
              >
                {ebook.description}
              </span>
              {descriptionCanExpand && (
                <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider text-gold/80">
                  {descriptionOpen
                    ? "Ver menos"
                    : "Ver descripción completa"}
                </span>
              )}
            </button>
          )}

          {ebook.has_pdf && (
            <button
              type="button"
              onClick={() => setPdfPreviewOpen(true)}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/25 bg-theme-elevated/40 px-3 py-1.5 font-outfit text-[0.65rem] font-semibold uppercase tracking-wider text-gold/90 transition hover:border-gold/45 hover:bg-theme-elevated/70 hover:text-gold"
            >
              <PdfPreviewIcon />
              Vista previa PDF
            </button>
          )}

          <div className="mt-auto pt-5">
            <div>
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
              onClick={() => addEbook(ebook, { openDrawer: true })}
              className="mt-4 w-full rounded-sm border border-gold/30 bg-transparent py-3 font-outfit text-[0.78rem] font-semibold uppercase tracking-widest text-gold transition hover:border-gold hover:bg-gold hover:text-black"
            >
              {inCart ? "Ver en mi pedido" : "+ Agregar al pedido"}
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
        </div>
      </article>

      {coverOpen && ebook.cover_url && (
        <EbookCoverModal
          title={ebook.title}
          coverUrl={ebook.cover_url}
          onClose={() => setCoverOpen(false)}
        />
      )}
      {pdfPreviewOpen && (
        <EbookPdfPreviewModal
          ebookId={ebook.id}
          title={ebook.title}
          onClose={() => setPdfPreviewOpen(false)}
        />
      )}
    </>
  );
}