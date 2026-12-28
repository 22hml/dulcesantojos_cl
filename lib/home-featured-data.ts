import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Product } from "@/types";
import type { PublicEbook } from "@/types/ebook";
import type {
  HomeFeaturedData,
  HomeFeaturedItem,
  HomeFeaturedSection,
  ResolvedFeaturedItem,
} from "@/types/home-featured";

async function loadHomeFeatured(): Promise<HomeFeaturedData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return { section: null, items: [] };
  }

  const supabase = createClient(url, key);

  const { data: sectionRow, error: sectionError } = await supabase
    .from("home_featured_section")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (sectionError || !sectionRow || !sectionRow.enabled) {
    return { section: null, items: [] };
  }

  const section = sectionRow as HomeFeaturedSection;

  const { data: itemRows, error: itemsError } = await supabase
    .from("home_featured_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (itemsError || !itemRows?.length) {
    return { section, items: [] };
  }

  const items = itemRows as HomeFeaturedItem[];
  const productIds = items
    .filter((i) => i.item_type === "product" && i.product_id)
    .map((i) => i.product_id as number);
  const ebookIds = items
    .filter((i) => i.item_type === "ebook" && i.ebook_id)
    .map((i) => i.ebook_id as number);

  const [productsRes, ebooksRes] = await Promise.all([
    productIds.length
      ? supabase.from("products").select("*").in("id", productIds).eq("active", true)
      : Promise.resolve({ data: [], error: null }),
    ebookIds.length
      ? supabase.from("public_ebooks").select("*").in("id", ebookIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const productById = new Map(
    ((productsRes.data ?? []) as Product[]).map((p) => [p.id, p])
  );
  const ebookById = new Map(
    ((ebooksRes.data ?? []) as PublicEbook[]).map((e) => [e.id, e])
  );

  const resolved: ResolvedFeaturedItem[] = [];
  for (const row of items) {
    if (row.item_type === "product" && row.product_id) {
      const product = productById.get(row.product_id);
      if (product) {
        resolved.push({
          kind: "product",
          itemId: row.id,
          itemBadge: row.item_badge,
          product,
        });
      }
    } else if (row.item_type === "ebook" && row.ebook_id) {
      const ebook = ebookById.get(row.ebook_id);
      if (ebook) {
        resolved.push({
          kind: "ebook",
          itemId: row.id,
          itemBadge: row.item_badge,
          ebook,
        });
      }
    }
  }

  return { section, items: resolved };
}

export const getHomeFeaturedData = unstable_cache(
  loadHomeFeatured,
  ["home-featured"],
  { revalidate: 60, tags: ["home-featured"] }
);