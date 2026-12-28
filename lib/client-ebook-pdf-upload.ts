import { PDFDocument } from "pdf-lib";
import { createClient } from "@supabase/supabase-js";
import { EBOOK_PDF_MAX_BYTES, formatBytesMb } from "@/lib/ebook-pdf-storage";
import { parseApiResponse } from "@/lib/parse-api-response";

const EBOOKS_PRIVATE_BUCKET = "ebooks-private";

type SignedUploadResponse = {
  path: string;
  signedUrl: string;
  token: string;
  filename?: string;
  error?: string;
  maxBytes?: number;
  fileSize?: number;
};

function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Faltan variables de Supabase en el cliente");
  }
  return createClient(url, key);
}

async function requestSignedUpload(body: Record<string, unknown>) {
  const res = await fetch("/api/admin/ebooks/upload-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const parsed = await parseApiResponse<SignedUploadResponse>(res);
  if (parsed.error || !parsed.data?.signedUrl) {
    throw new Error(parsed.error || "No se pudo preparar la subida");
  }
  return parsed.data;
}

async function uploadBlobToSignedUrl(
  path: string,
  token: string,
  blob: Blob,
  contentType: string
) {
  const supabase = supabaseBrowser();
  const { error } = await supabase.storage
    .from(EBOOKS_PRIVATE_BUCKET)
    .uploadToSignedUrl(path, token, blob, {
      contentType,
      upsert: true,
    });

  if (error) {
    throw new Error(error.message || "Error al subir a Supabase Storage");
  }
}

export async function buildClientPreviewPdfBlob(
  file: File
): Promise<Blob | null> {
  try {
    const bytes = await file.arrayBuffer();
    const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pageCount = source.getPageCount();
    if (pageCount === 0) return null;

    const previewPages =
      pageCount >= 3 ? [0, 1] : pageCount >= 2 ? [0, 1] : [0];
    const previewDoc = await PDFDocument.create();
    const copied = await previewDoc.copyPages(source, previewPages);
    for (const page of copied) previewDoc.addPage(page);
    const out = await previewDoc.save();
    return new Blob([new Uint8Array(out)], { type: "application/pdf" });
  } catch {
    return null;
  }
}

export type EbookPdfUploadProgress =
  | "validating"
  | "main-url"
  | "main-upload"
  | "preview-build"
  | "preview-url"
  | "preview-upload"
  | "done";

export type EbookPdfUploadResult = {
  path: string;
  filename: string;
  size: number;
  previewUploaded: boolean;
};

export type EbookPdfUploadError = {
  title: string;
  message: string;
};

export function validateEbookPdfFile(file: File): EbookPdfUploadError | null {
  const mime = file.type || "application/pdf";
  if (!mime.includes("pdf") && !file.name.toLowerCase().endsWith(".pdf")) {
    return {
      title: "Archivo no válido",
      message: "Solo puedes subir archivos PDF.",
    };
  }
  if (file.size > EBOOK_PDF_MAX_BYTES) {
    return {
      title: "PDF demasiado grande",
      message: `Este archivo pesa ${formatBytesMb(file.size)}. El máximo permitido en Supabase es ${formatBytesMb(EBOOK_PDF_MAX_BYTES)} (50 MB). Comprime el PDF o reduce su tamaño e inténtalo de nuevo.`,
    };
  }
  if (file.size <= 0) {
    return { title: "Archivo vacío", message: "El PDF seleccionado está vacío." };
  }
  return null;
}

export async function uploadEbookPdfWithPreview(
  file: File,
  ebookId: number,
  onProgress?: (step: EbookPdfUploadProgress) => void
): Promise<EbookPdfUploadResult> {
  const validation = validateEbookPdfFile(file);
  if (validation) {
    throw validation;
  }

  onProgress?.("main-url");
  const mainSigned = await requestSignedUpload({
    ebookId,
    filename: file.name,
    contentType: file.type || "application/pdf",
    fileSize: file.size,
    uploadKind: "main",
  });

  onProgress?.("main-upload");
  await uploadBlobToSignedUrl(
    mainSigned.path,
    mainSigned.token,
    file,
    file.type || "application/pdf"
  );

  let previewUploaded = false;
  onProgress?.("preview-build");
  const previewBlob = await buildClientPreviewPdfBlob(file);

  if (previewBlob) {
    try {
      onProgress?.("preview-url");
      const previewSigned = await requestSignedUpload({
        ebookId,
        filename: file.name.replace(/\.pdf$/i, ".preview.pdf"),
        contentType: "application/pdf",
        fileSize: previewBlob.size,
        uploadKind: "preview",
        mainPath: mainSigned.path,
      });

      onProgress?.("preview-upload");
      await uploadBlobToSignedUrl(
        previewSigned.path,
        previewSigned.token,
        previewBlob,
        "application/pdf"
      );
      previewUploaded = true;
    } catch (e) {
      console.warn("Vista previa no subida:", e);
    }
  }

  onProgress?.("done");
  return {
    path: mainSigned.path,
    filename: file.name,
    size: file.size,
    previewUploaded,
  };
}