import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { DEMO_PRODUCTS } from "@/lib/demo-products";
import { resolveHeroGrid } from "@/lib/hero-slots";
import type { Product } from "@/types";
import { buildExperienciaCatalog } from "./catalog";

async function loadProducts(): Promise<{
  products: Product[];
  heroImage: string;
}> {
  const snapshotPath = process.env.HOME_DATA_SNAPSHOT?.trim();
  if (snapshotPath) {
    const { readFile } = await import("node:fs/promises");
    const raw = JSON.parse(await readFile(snapshotPath, "utf8")) as {
      products: Product[];
      heroItems: { imageUrl: string | null }[];
    };
    const heroImage =
      raw.heroItems.find((h) => h.imageUrl)?.imageUrl ??
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/hero/1790549258555-rkbdwkw7hdj.jpeg";
    return { products: raw.products, heroImage };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    const products = DEMO_PRODUCTS;
    const heroItems = resolveHeroGrid(null, products);
    const heroImage =
      heroItems.find((h) => h.imageUrl)?.imageUrl ?? "/logo.png";
    return { products, heroImage };
  }

  const supabase = createClient(url, key);
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("category")
    .order("name");
  const products = (data?.length ? data : DEMO_PRODUCTS) as Product[];
  const heroItems = resolveHeroGrid(null, products);
  const heroImage =
    heroItems.find((h) => h.imageUrl)?.imageUrl ?? "/logo.png";
  return { products, heroImage };
}

const loadCached = unstable_cache(
  async () => {
    const { products, heroImage } = await loadProducts();
    return buildExperienciaCatalog(products, heroImage);
  },
  ["experiencia-wow-catalog"],
  { revalidate: 120 }
);

export async function getExperienciaCatalog() {
  return loadCached();
}

export async function getExperienciaProducts(): Promise<Product[]> {
  const snapshotPath = process.env.HOME_DATA_SNAPSHOT?.trim();
  if (snapshotPath) {
    const { readFile } = await import("node:fs/promises");
    const raw = JSON.parse(await readFile(snapshotPath, "utf8")) as {
      products: Product[];
    };
    return raw.products;
  }
  const { products } = await loadProducts();
  return products;
}