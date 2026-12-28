import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import {
  EBOOK_PDF_MAX_BYTES,
  ebookPreviewStoragePath,
  formatBytesMb,
} from "@/lib/ebook-pdf-storage";
import {
  EBOOKS_PRIVATE_BUCKET,
  ensureEbooksPrivateBucket,
} from "@/lib/ebooks-private-bucket";
import { createAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type Body = {
  ebookId?: number;
  filename?: string;
  contentType?: string;
  fileSize?: number;
  /** "preview" genera ruta .preview.pdf junto al PDF principal */
  uploadKind?: "main" | "preview";
  mainPath?: string;
};

function safePdfFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 80) || "libro.pdf";
}

export async function POST(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json(
      { error: "Envía JSON: ebookId, filename, contentType, fileSize" },
      { status: 400 }
    );
  }

  const ebookId = Number(body.ebookId);
  const fileSize = Number(body.fileSize);
  const contentType = (body.contentType || "application/pdf").trim();
  const uploadKind = body.uploadKind === "preview" ? "preview" : "main";

  if (!Number.isInteger(ebookId) || ebookId <= 0) {
    return NextResponse.json({ error: "ebookId requerido" }, { status: 400 });
  }

  if (!contentType.includes("pdf")) {
    return NextResponse.json(
      { error: "Solo se permiten archivos PDF" },
      { status: 400 }
    );
  }

  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return NextResponse.json({ error: "fileSize inválido" }, { status: 400 });
  }

  if (uploadKind === "main" && fileSize > EBOOK_PDF_MAX_BYTES) {
    return NextResponse.json(
      {
        error: `El archivo pesa ${formatBytesMb(fileSize)} y supera el máximo de ${formatBytesMb(EBOOK_PDF_MAX_BYTES)} en Supabase. Comprime el PDF o divide el contenido.`,
        maxBytes: EBOOK_PDF_MAX_BYTES,
        fileSize,
      },
      { status: 400 }
    );
  }

  if (uploadKind === "preview" && fileSize > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "La vista previa generada es demasiado grande" },
      { status: 400 }
    );
  }

  const originalName = safePdfFilename(String(body.filename || "libro.pdf"));
  let path: string;

  if (uploadKind === "preview") {
    const mainPath = String(body.mainPath || "").trim();
    if (!mainPath) {
      return NextResponse.json(
        { error: "mainPath requerido para subir la vista previa" },
        { status: 400 }
      );
    }
    path = ebookPreviewStoragePath(mainPath);
  } else {
    path = `ebook-${ebookId}/${Date.now()}-${originalName}`;
  }

  const supabase = createAdminClient();

  try {
    await ensureEbooksPrivateBucket(supabase);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Bucket no disponible";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const { data, error } = await supabase.storage
    .from(EBOOKS_PRIVATE_BUCKET)
    .createSignedUploadUrl(path, { upsert: true });

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      {
        error:
          error?.message ||
          "No se pudo crear URL de subida. Revisa el bucket ebooks-private.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    path: data.path ?? path,
    signedUrl: data.signedUrl,
    token: data.token,
    filename: body.filename || originalName,
    maxBytes: EBOOK_PDF_MAX_BYTES,
    uploadKind,
  });
}