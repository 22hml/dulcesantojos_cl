/** Límite Supabase bucket ebooks-private (plan Free / estándar). */
export const EBOOK_PDF_MAX_BYTES = 50 * 1024 * 1024;

/** Adjunto Resend: margen bajo el límite ~40 MB payload (base64 ~33%). */
export const EBOOK_EMAIL_ATTACH_MAX_BYTES = 20 * 1024 * 1024;

/** PDF principal <= esto: el servidor puede generar preview on-the-fly si falta .preview.pdf */
export const EBOOK_SERVER_PREVIEW_MAX_BYTES = 10 * 1024 * 1024;

export function ebookPreviewStoragePath(mainPath: string): string {
  const trimmed = mainPath.trim();
  if (!trimmed) return "";
  return trimmed.replace(/\.pdf$/i, "") + ".preview.pdf";
}

export function formatBytesMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}