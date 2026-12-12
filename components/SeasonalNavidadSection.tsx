import Link from "next/link";
import { formatCLP } from "@/lib/format";
import { pickNavidadHighlightProducts } from "@/lib/navidad-highlights";
import type { NavidadGalleryItem } from "@/lib/navidad-cake-gallery";
import type { NavidadDesignVariant } from "@/lib/navidad-design";
import NavidadCakeGallery from "@/components/navidad/NavidadCakeGallery";
import type { Product } from "@/types";

type Props = {
  products: Product[];
  galleryItems?: NavidadGalleryItem[];
  festiveVariant?: NavidadDesignVariant | null;
};

const CATEGORY_LINKS = [
  { href: "/cajas-para-tortas", label: "Cajas para tortas" },
  { href: "/toppers", label: "Toppers" },
  { href: "/impresion-comestible", label: "Impresión comestible" },
  { href: "/tortas", label: "Tortas a pedido" },
] as const;

function sectionSurface(variant: NavidadDesignVariant | null | undefined) {
  if (variant === "b") {
    return "border-y border-red-900/25 bg-gradient-to-b from-red-950/25 via-gold/10 to-theme-base";
  }
  if (variant === "c") {
    return "border-y border-gold/30 bg-gradient-to-b from-gold/15 via-theme-base to-theme-base";
  }
  return "border-y border-gold/20 bg-gradient-to-b from-gold/10 via-theme-base to-theme-base";
}

export default function SeasonalNavidadSection({
  products,
  galleryItems = [],
  festiveVariant = null,
}: Props) {
  const highlights = pickNavidadHighlightProducts(products);

  return (
    <section
      id="navidad-section"
      className={`${sectionSurface(festiveVariant)} px-[4%] py-12 sm:px-[5%] sm:py-16`}
      aria-labelledby="navidad-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold">
          Temporada
        </p>
        <h2
          id="navidad-heading"
          className="font-bebas text-[clamp(2rem,4vw,2.8rem)] leading-none tracking-wide text-theme"
        >
          Navidad{" "}
          <span className="font-script text-gold">en Dulces Antojos</span>
        </h2>
        <p className="mt-4 max-w-2xl text-[0.9rem] leading-relaxed text-gray">
          Arma regalos y mesas dulces con insumos del shop o pide tortas y postres
          con anticipación. Estos son productos que ya tenemos en tienda; para
          tortas personalizadas escríbenos por WhatsApp.
        </p>

        <NavidadCategoryLinks />

        {galleryItems.length > 0 && (
          <NavidadCakeGallery items={galleryItems} />
        )}

        {highlights.length > 0 && (
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((p) => (
              <li
                key={p.id}
                className="flex flex-col justify-between rounded border border-border bg-theme-card p-4"
              >
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-gold">
                    {p.category || "Shop"}
                  </p>
                  <p className="mt-1 font-semibold text-theme">{p.name}</p>
                  {p.description && (
                    <p className="mt-2 line-clamp-2 text-[0.78rem] text-gray">
                      {p.description}
                    </p>
                  )}
                </div>
                <p className="mt-3 font-bebas text-xl text-gold">
                  {formatCLP(p.price)}
                  {p.unit ? (
                    <span className="ml-1 font-outfit text-[0.65rem] font-normal text-gray">
                      / {p.unit}
                    </span>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 text-center text-[0.85rem] text-gray">
          <Link href="/#catalogo" className="text-gold hover:underline">
            Ver catálogo completo
          </Link>
        </p>
      </div>
    </section>
  );
}

function NavidadCategoryLinks() {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {CATEGORY_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded border border-gold/30 bg-theme-card px-3 py-2 text-[0.78rem] font-semibold text-theme transition hover:border-gold hover:text-gold"
        >
          {link.label} →
        </Link>
      ))}
    </div>
  );
}