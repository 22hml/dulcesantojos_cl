"use client";

import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import EbookCard from "@/components/ebooks/EbookCard";
import { formatCLP } from "@/lib/format";
import { getEffectivePriceClp } from "@/lib/ebook-pricing";
import { getDiscountedPrice } from "@/types";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import type {
  HomeFeaturedSection,
  ResolvedFeaturedItem,
} from "@/types/home-featured";

type Props = {
  section: HomeFeaturedSection;
  items: ResolvedFeaturedItem[];
};

export default function HomeFeaturedGrid({ section, items }: Props) {
  const allDefault =
    section.show_image &&
    section.show_description &&
    section.show_price &&
    section.show_badge;

  return (
    <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-px border border-border bg-border">
      {items.map((item) => {
        if (item.kind === "product") {
          if (allDefault && !item.itemBadge) {
            return <ProductCard key={`p-${item.itemId}`} product={item.product} />;
          }
          return (
            <FeaturedProductCard
              key={`p-${item.itemId}`}
              item={item}
              section={section}
            />
          );
        }

        if (allDefault) {
          return (
            <EbookCard
              key={`e-${item.itemId}`}
              ebook={item.ebook}
              itemBadge={section.show_badge ? item.itemBadge : null}
            />
          );
        }

        return (
          <FeaturedEbookCard
            key={`e-${item.itemId}`}
            item={item}
            section={section}
          />
        );
      })}
    </div>
  );
}

function FeaturedProductCard({
  item,
  section,
}: {
  item: Extract<ResolvedFeaturedItem, { kind: "product" }>;
  section: HomeFeaturedSection;
}) {
  const p = item.product;
  const price = getDiscountedPrice(p);

  return (
    <article className="bg-card p-6">
      {section.show_badge && item.itemBadge && (
        <span className="mb-2 inline-block rounded-sm bg-gold px-2.5 py-1 text-[0.62rem] font-bold uppercase text-black">
          {item.itemBadge}
        </span>
      )}
      {section.show_image && (
        <div className="relative mb-4 h-40 overflow-hidden rounded-sm bg-theme-elevated">
          {p.image_url ? (
            <Image
              src={p.image_url}
              alt={p.name}
              fill
              className="object-cover"
              sizes="290px"
              unoptimized={isSupabaseStorageUrl(p.image_url)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">🎂</div>
          )}
        </div>
      )}
      <h3 className="font-bebas text-xl text-theme">{p.name}</h3>
      {section.show_description && p.description && (
        <p className="mt-2 line-clamp-3 text-sm text-gray">{p.description}</p>
      )}
      {section.show_price && (
        <p className="mt-3 font-bebas text-2xl text-gold">{formatCLP(price)}</p>
      )}
      <Link
        href="/#catalogo"
        className="mt-4 inline-block text-sm font-semibold text-gold hover:underline"
      >
        Ver en catálogo →
      </Link>
    </article>
  );
}

function FeaturedEbookCard({
  item,
  section,
}: {
  item: Extract<ResolvedFeaturedItem, { kind: "ebook" }>;
  section: HomeFeaturedSection;
}) {
  const e = item.ebook;
  const price = getEffectivePriceClp(e);

  return (
    <article className="bg-card p-6">
      {section.show_badge && item.itemBadge && (
        <span className="mb-2 inline-block rounded-sm bg-gold px-2.5 py-1 text-[0.62rem] font-bold uppercase text-black">
          {item.itemBadge}
        </span>
      )}
      {section.show_image && (
        <div className="relative mb-4 h-40 overflow-hidden rounded-sm bg-theme-elevated">
          {e.cover_url ? (
            <Image
              src={e.cover_url}
              alt={e.title}
              fill
              className="object-cover"
              sizes="290px"
              unoptimized={isSupabaseStorageUrl(e.cover_url)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">📖</div>
          )}
        </div>
      )}
      <h3 className="font-bebas text-xl text-theme">{e.title}</h3>
      {section.show_description && e.description && (
        <p className="mt-2 line-clamp-3 text-sm text-gray">{e.description}</p>
      )}
      {section.show_price && (
        <p className="mt-3 font-bebas text-2xl text-gold">{formatCLP(price)}</p>
      )}
      <Link
        href="/ebooks"
        className="mt-4 inline-block text-sm font-semibold text-gold hover:underline"
      >
        Comprar e-book →
      </Link>
    </article>
  );
}