const STORAGE_KEY = "da_checkout_line_meta";

export type LineMetaEntry = {
  printImageUrl?: string;
  zoom?: number;
  volumeDiscountLabel?: string;
};

export function readLineMeta(): Record<string, LineMetaEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, LineMetaEntry>;
  } catch {
    return {};
  }
}

export function setLineMetaForProduct(
  productId: number,
  meta: LineMetaEntry
) {
  const all = readLineMeta();
  all[String(productId)] = meta;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function clearLineMeta() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
}