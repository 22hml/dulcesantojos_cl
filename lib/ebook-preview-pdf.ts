import { PDFDocument } from "pdf-lib";

/** Primeras 2 páginas (o 1 si el PDF es corto), igual que la vista pública. */
export async function extractPreviewPdfBytes(
  sourcePdf: Uint8Array | Buffer
): Promise<Uint8Array> {
  const source = await PDFDocument.load(sourcePdf, { ignoreEncryption: true });
  const pageCount = source.getPageCount();
  if (pageCount === 0) {
    throw new Error("PDF sin páginas");
  }

  const previewPages =
    pageCount >= 3 ? [0, 1] : pageCount >= 2 ? [0, 1] : [0];

  const previewDoc = await PDFDocument.create();
  const copied = await previewDoc.copyPages(source, previewPages);
  for (const page of copied) previewDoc.addPage(page);

  return previewDoc.save();
}