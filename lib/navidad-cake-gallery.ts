import type { Product } from "@/types";

export type NavidadGalleryItem = {
  id: string;
  name: string;
  imageUrl: string | null;
  /** true = foto real del catálogo Supabase o producto activo */
  isRealPhoto: boolean;
  placeholderLabel?: string;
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

/** URLs reales de tortas Navidad en Supabase (mismo catálogo que producción). */
const PRODUCTION_NAVIDAD_IMAGES: Omit<NavidadGalleryItem, "isRealPhoto">[] = [
  {
    id: "prod-42",
    name: "Torta Navidad",
    imageUrl:
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796138844071-ab0772ika3a.jpeg",
  },
  {
    id: "prod-44",
    name: "Torta vintage Navidad 8-10p",
    imageUrl:
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796139044367-65raqdeh6o.jpeg",
  },
  {
    id: "prod-43",
    name: "Rosas Vainilla Nutella",
    imageUrl:
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796138904736-1u2vr0rl3q.jpeg",
  },
  {
    id: "prod-46",
    name: "Torta navideña Rectangular 12-15p",
    imageUrl:
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796139175670-evk5ngyg2xq.jpeg",
  },
  {
    id: "prod-45",
    name: "Torta vintage Navidad 12-15p",
    imageUrl:
      "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796139102826-fgjtcj9rqsb.jpeg",
  },
];

const PLACEHOLDER_SLOTS: NavidadGalleryItem[] = [
  {
    id: "ph-1",
    name: "Torta Pan de Pascua",
    imageUrl: null,
    isRealPhoto: false,
    placeholderLabel: "Foto pendiente — Pan de Pascua decorado",
  },
  {
    id: "ph-2",
    name: "Torta árbol o dona navideña",
    imageUrl: null,
    isRealPhoto: false,
    placeholderLabel: "Foto pendiente — diseño árbol / dona",
  },
];

export function buildNavidadCakeGallery(products: Product[]): NavidadGalleryItem[] {
  const fromDb = products
    .filter(isNavidadProduct)
    .filter((p) => p.image_url)
  .map((p) => ({
      id: `db-${p.id}`,
      name: p.name,
      imageUrl: p.image_url,
      isRealPhoto: true as const,
    }));

  const items: NavidadGalleryItem[] =
    fromDb.length >= 3
      ? fromDb
      : PRODUCTION_NAVIDAD_IMAGES.map((item) => ({
          ...item,
          isRealPhoto: true,
        }));

  const merged: NavidadGalleryItem[] = [...items];
  if (merged.length < 6) {
    merged.push(...PLACEHOLDER_SLOTS.slice(0, 6 - merged.length));
  }

  return merged.slice(0, 6);
}