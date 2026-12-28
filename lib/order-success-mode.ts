import { isEbookExternalReference } from "@/lib/ebook-external-ref";

export type OrderSuccessDeliveryMode = "physical" | "digital" | "mixed";

type OrderItemRow = {
  is_ebook?: boolean;
};

export function orderItemsDeliveryMode(
  items: unknown
): OrderSuccessDeliveryMode {
  if (!Array.isArray(items) || items.length === 0) return "physical";
  const rows = items as OrderItemRow[];
  const hasEbook = rows.some((i) => i.is_ebook === true);
  const hasPhysical = rows.some((i) => !i.is_ebook);
  if (hasEbook && hasPhysical) return "mixed";
  if (hasEbook) return "digital";
  return "physical";
}

export function resolveSuccessDeliveryMode(
  externalReference: string | undefined,
  orderItems: unknown | null
): OrderSuccessDeliveryMode {
  if (isEbookExternalReference(externalReference)) return "digital";
  if (orderItems) return orderItemsDeliveryMode(orderItems);
  return "physical";
}

/** Id numérico del pedido e-book para /api/ebooks/verify */
export function ebookVerifyOrderIdFromReference(
  externalReference: string | undefined
): string | undefined {
  if (!externalReference?.trim()) return undefined;
  const ref = externalReference.trim();
  const single = /^ebook_(\d+)$/.exec(ref);
  if (single) return single[1];
  const bundle = /^ebook_bundle_([\d-]+)$/.exec(ref);
  if (bundle) return bundle[1].split("-")[0];
  return undefined;
}