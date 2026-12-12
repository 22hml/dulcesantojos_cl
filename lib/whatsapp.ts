import { BUSINESS } from "@/lib/seo/site";

/** Mensaje prefijado para consultas generales (botón flotante y enlaces). */
export const WHATSAPP_CONSULT_PREFILL =
  "Hola Dulces Antojos, quiero consultar por…";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Número WhatsApp en formato wa.me (solo dígitos, con código país 56).
 * Prioriza `NEXT_PUBLIC_WA_NUMBER`; si no está, usa el teléfono del negocio en JSON-LD.
 */
export function getWhatsAppDigits(): string | null {
  const fromEnv = process.env.NEXT_PUBLIC_WA_NUMBER?.trim();
  if (fromEnv) {
    const d = digitsOnly(fromEnv);
    if (d.length >= 10) return d;
  }
  const fromBusiness = digitsOnly(BUSINESS.telephone);
  return fromBusiness.length >= 10 ? fromBusiness : null;
}

export function buildWhatsAppUrl(text: string): string | null {
  const digits = getWhatsAppDigits();
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildConsultWhatsAppUrl(): string | null {
  return buildWhatsAppUrl(WHATSAPP_CONSULT_PREFILL);
}