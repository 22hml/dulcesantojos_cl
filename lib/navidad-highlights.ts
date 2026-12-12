import type { Product } from "@/types";

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Productos shop existentes que encajan con regalos / Navidad (sin inventar ítems). */
export function pickNavidadHighlightProducts(
  products: Product[],
  limit = 4
): Product[] {
  const needles = ["caja", "pack", "topper", "visor", "carton", "cartón"];
  const candidates = products.filter((p) => {
    if (p.mode !== "shop" || p.active === false) return false;
    const blob = norm(`${p.name} ${p.category ?? ""}`);
    return needles.some((n) => blob.includes(n));
  });
  return candidates.slice(0, limit);
}