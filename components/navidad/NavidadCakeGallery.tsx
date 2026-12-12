"use client";

import Image from "next/image";
import Link from "next/link";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import type { NavidadGalleryItem } from "@/lib/navidad-cake-gallery";
import { useNavidadDesign } from "./NavidadDesignProvider";

type Props = {
  items: NavidadGalleryItem[];
};

export default function NavidadCakeGallery({ items }: Props) {
  const variant = useNavidadDesign() ?? "a";

  if (items.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h3 className="font-bebas text-xl tracking-wide text-theme sm:text-2xl">
          Tortas de{" "}
          <span className="font-script text-gold">Navidad</span>
        </h3>
        <Link
          href="/tortas"
          className="text-[0.75rem] font-semibold text-gold hover:underline"
        >
          Ver tortas a pedido →
        </Link>
      </div>
      <ul
        className={`flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin ${
          variant === "b"
            ? "rounded-lg border border-red-900/30 bg-red-950/10 p-3"
            : variant === "c"
              ? "rounded-lg border border-gold/20 bg-gold/5 p-3"
              : ""
        }`}
      >
        {items.map((item) => (
          <li
            key={item.id}
            className="w-[min(42vw,9.5rem)] shrink-0 snap-start sm:w-[10.5rem]"
          >
            <figure
              className={`overflow-hidden rounded-lg border bg-theme-card ${
                variant === "b" ? "border-red-900/35" : "border-border"
              }`}
            >
              <div className="relative aspect-[4/5] w-full">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="168px"
                    unoptimized={isSupabaseStorageUrl(item.imageUrl)}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-gold/15 to-transparent px-2 text-center">
                    <span className="text-2xl opacity-70" aria-hidden>
                      🎄
                    </span>
                    <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-gold">
                      Placeholder
                    </p>
                    <p className="text-[0.65rem] leading-snug text-gray">
                      {item.placeholderLabel}
                    </p>
                  </div>
                )}
                {!item.isRealPhoto && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-gold">
                    Pendiente
                  </span>
                )}
              </div>
              <figcaption className="px-2 py-2">
                <p className="line-clamp-2 text-[0.72rem] font-medium leading-snug text-theme">
                  {item.name}
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}