export type HomeFeaturedSection = {
  id: number;
  enabled: boolean;
  badge: string | null;
  title: string;
  subtitle: string | null;
  show_image: boolean;
  show_description: boolean;
  show_price: boolean;
  show_badge: boolean;
};

export type FeaturedItemType = "product" | "ebook";

export type HomeFeaturedItem = {
  id: number;
  item_type: FeaturedItemType;
  product_id: number | null;
  ebook_id: number | null;
  sort_order: number;
  item_badge: string | null;
};

export type ResolvedFeaturedProduct = {
  kind: "product";
  itemId: number;
  itemBadge: string | null;
  product: import("@/types").Product;
};

export type ResolvedFeaturedEbook = {
  kind: "ebook";
  itemId: number;
  itemBadge: string | null;
  ebook: import("@/types/ebook").PublicEbook;
};

export type ResolvedFeaturedItem = ResolvedFeaturedProduct | ResolvedFeaturedEbook;

export type HomeFeaturedData = {
  section: HomeFeaturedSection | null;
  items: ResolvedFeaturedItem[];
};