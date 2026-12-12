import type { Product } from "@/types";

export function shopProducts(products: Product[]): Product[] {
  return products.filter((p) => p.mode === "shop" && p.active !== false);
}

export function cajaProducts(products: Product[]): Product[] {
  return shopProducts(products).filter((p) =>
    /caja/i.test(`${p.name} ${p.category ?? ""}`)
  );
}

export function impresionProducts(products: Product[]): Product[] {
  return shopProducts(products).filter((p) =>
    /impresi[oó]n/i.test(p.name)
  );
}