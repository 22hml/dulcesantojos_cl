import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function buildEbookUsdWhatsAppUrl(
  title: string,
  priceUsd: number
): string | null {
  const text = `Hola Dulces Antojos, quiero comprar el e-book "${title}" por USD $${priceUsd.toFixed(0)} (pago internacional).`;
  return buildWhatsAppUrl(text);
}