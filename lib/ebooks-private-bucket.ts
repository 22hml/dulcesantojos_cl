import type { SupabaseClient } from "@supabase/supabase-js";
import { EBOOK_PDF_MAX_BYTES } from "@/lib/ebook-pdf-storage";

const BUCKET_ID = "ebooks-private";

export async function ensureEbooksPrivateBucket(
  supabase: SupabaseClient
): Promise<void> {
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) {
    throw new Error(`No se pudo listar buckets: ${listErr.message}`);
  }

  const opts = {
    public: false,
    fileSizeLimit: EBOOK_PDF_MAX_BYTES,
    allowedMimeTypes: ["application/pdf"],
  };

  const exists = buckets?.some((b) => b.id === BUCKET_ID);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET_ID, opts);
    if (error && !/already exists/i.test(error.message)) {
      throw new Error(`No se pudo crear bucket ${BUCKET_ID}: ${error.message}`);
    }
    return;
  }

  const { error: updateErr } = await supabase.storage.updateBucket(
    BUCKET_ID,
    opts
  );
  if (updateErr) {
    console.warn("updateBucket ebooks-private:", updateErr.message);
  }
}

export { BUCKET_ID as EBOOKS_PRIVATE_BUCKET };