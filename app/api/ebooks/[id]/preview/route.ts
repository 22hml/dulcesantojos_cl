import { NextResponse } from "next/server";
import { downloadEbookPdf } from "@/lib/ebook-email";
import { extractPreviewPdfBytes } from "@/lib/ebook-preview-pdf";
import {
  EBOOK_SERVER_PREVIEW_MAX_BYTES,
  ebookPreviewStoragePath,
} from "@/lib/ebook-pdf-storage";
import { serviceGetEbookById } from "@/lib/supabase-service";

export const runtime = "nodejs";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  try {
    const ebookId = Number(params.id);
    if (!Number.isInteger(ebookId) || ebookId <= 0) {
      return NextResponse.json({ error: "E-book inválido" }, { status: 400 });
    }

    const ebook = await serviceGetEbookById(ebookId);
    if (!ebook || ebook.active !== true) {
      return NextResponse.json({ error: "No disponible" }, { status: 404 });
    }

    const pdfPath = String(ebook.pdf_path || "").trim();
    if (!pdfPath) {
      return NextResponse.json({ error: "Sin PDF" }, { status: 404 });
    }

    const previewPath = ebookPreviewStoragePath(pdfPath);
    let body: Buffer | null = await downloadEbookPdf(previewPath);

    if (!body) {
      const fullPdf = await downloadEbookPdf(pdfPath);
      if (!fullPdf) {
        return NextResponse.json({ error: "Sin PDF" }, { status: 404 });
      }

      if (fullPdf.length > EBOOK_SERVER_PREVIEW_MAX_BYTES) {
        return NextResponse.json(
          {
            error: "preview_unavailable",
            message:
              "La vista previa se generará cuando el PDF esté optimizado. Usa la portada o compra para ver el contenido completo.",
            cover_url: (ebook.cover_url as string | null) ?? null,
          },
          { status: 404 }
        );
      }

      const previewBytes = await extractPreviewPdfBytes(fullPdf);
      body = Buffer.from(previewBytes);
    }

    return new NextResponse(new Uint8Array(body), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": 'inline; filename="vista-previa.pdf"',
      },
    });
  } catch (e) {
    console.error("ebook preview:", e);
    return NextResponse.json(
      { error: "No se pudo generar la vista previa" },
      { status: 500 }
    );
  }
}