export type EbookCheckoutReference =
  | { kind: "single"; orderId: number }
  | { kind: "bundle"; orderIds: number[] };

export function buildEbookExternalReference(orderIds: number[]): string {
  const ids = Array.from(
    new Set(orderIds.filter((id) => Number.isInteger(id) && id > 0))
  );
  if (ids.length === 0) return "";
  if (ids.length === 1) return `ebook_${ids[0]}`;
  return `ebook_bundle_${ids.join("-")}`;
}

export function isEbookExternalReference(ref: string | undefined): boolean {
  return parseEbookCheckoutReference(ref) !== null;
}

export function parseEbookCheckoutReference(
  ref: string | undefined
): EbookCheckoutReference | null {
  if (!ref) return null;
  const trimmed = ref.trim();

  const single = /^ebook_(\d+)$/.exec(trimmed);
  if (single) {
    const orderId = Number(single[1]);
    return Number.isNaN(orderId) ? null : { kind: "single", orderId };
  }

  const bundle = /^ebook_bundle_([\d-]+)$/.exec(trimmed);
  if (bundle) {
    const orderIds = bundle[1]
      .split("-")
      .map((s) => Number(s))
      .filter((n) => Number.isInteger(n) && n > 0);
    if (orderIds.length === 0) return null;
    return { kind: "bundle", orderIds };
  }

  return null;
}