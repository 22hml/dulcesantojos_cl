import Image from "next/image";
import Link from "next/link";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import type { NavidadGalleryItem } from "@/lib/navidad-cake-gallery";

type Props = {
  items: NavidadGalleryItem[];
};

export default function NavidadCakeGallery({ items }: Props) {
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
      <ul className="flex gap-3 overflow-x-auto rounded-lg border border-red-900/30 bg-red-950/10 p-3 pb-2 snap-x snap-mandatory">
        {items.map((item) => (
          <li
            key={item.id}
            className="w-[min(42vw,9.5rem)] shrink-0 snap-start sm:w-[10.5rem]"
          >
            <figure className="overflow-hidden rounded-lg border border-red-900/35 bg-theme-card">
              <div className="relative aspect-[4/5] w-full">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="168px"
                  unoptimized={isSupabaseStorageUrl(item.imageUrl)}
                />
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