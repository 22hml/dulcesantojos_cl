import type { Product } from "@/types";

export type NavidadGalleryItem = {
  id: string;
  name: string;
  imageUrl: string;
};

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function isNavidadProduct(p: Product): boolean {
  const blob = norm(`${p.name} ${p.category ?? ""} ${p.highlight ?? ""}`);
  return (
    p.mode === "pasteleria" &&
    p.active !== false &&
    (blob.includes("navidad") ||
      blob.includes("navide") ||
      blob.includes("navudad") ||
      blob.includes("promo navidad"))
  );
}

/** Solo productos reales con foto; sin placeholders en producción. */
export function buildNavidadCakeGallery(products: Product[]): NavidadGalleryItem[] {
  return products
    .filter(isNavidadProduct)
    .filter((p): p is Product & { image_url: string } => Boolean(p.image_url))
    .map((p) => ({
      id: String(p.id),
      name: p.name,
      imageUrl: p.image_url,
    }));
}