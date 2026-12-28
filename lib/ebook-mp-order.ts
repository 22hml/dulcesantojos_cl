import {
  buildSignedEbookPdfUrl,
  downloadEbookPdf,
  sendEbookDeliveryEmail,
} from "@/lib/ebook-email";
import type { MpPayment } from "@/lib/mp-payment";
import { fetchMpPayment } from "@/lib/mp-payment";
import {
  parseEbookExternalReference,
  serviceGetEbookOrder,
  serviceRpc,
} from "@/lib/supabase-service";

function pdfFilename(title: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "ebook-dulces-antojos"}.pdf`;
}

async function fulfillEbookPdfDelivery(
  orderId: number,
  force = false
): Promise<void> {
  const claimed = await serviceRpc<boolean>("claim_ebook_pdf_delivery", {
    p_order_id: orderId,
    p_force: force,
  });

  if (!claimed) return;

  let success = false;
  try {
    const row = (await serviceGetEbookOrder(orderId)) as {
      status?: string;
      customer_name?: string;
      customer_email?: string;
      amount_clp?: number;
      ebooks?: unknown;
    } | null;
    if (!row || row.status !== "paid") {
      await serviceRpc("complete_ebook_pdf_delivery", {
        p_order_id: orderId,
        p_success: false,
      });
      return;
    }

    const ebooks = row.ebooks as
      | { title?: string; pdf_path?: string | null; cover_url?: string | null }
      | { title?: string; pdf_path?: string | null; cover_url?: string | null }[]
      | null;

    const ebook = Array.isArray(ebooks) ? ebooks[0] : ebooks;
    const pdfPath = ebook?.pdf_path?.trim();
    const title = String(ebook?.title || "E-book Dulces Antojos");

    if (!pdfPath) {
      console.error("E-book sin PDF en storage:", orderId);
      await serviceRpc("complete_ebook_pdf_delivery", {
        p_order_id: orderId,
        p_success: false,
      });
      return;
    }

    const signedUrl = await buildSignedEbookPdfUrl(pdfPath);
    const pdfBuffer = await downloadEbookPdf(pdfPath);

    await sendEbookDeliveryEmail({
      orderId,
      customerName: String(row.customer_name || "Cliente"),
      customerEmail: String(row.customer_email),
      ebookTitle: title,
      coverUrl: (ebook?.cover_url as string | null) ?? null,
      amountClp: Number(row.amount_clp),
      pdfBuffer,
      pdfFilename: pdfFilename(title),
      signedDownloadUrl: signedUrl,
    });

    success = true;
  } catch (e) {
    console.error("fulfillEbookPdfDelivery:", e);
    success = false;
  }

  await serviceRpc("complete_ebook_pdf_delivery", {
    p_order_id: orderId,
    p_success: success,
  });
}

export async function confirmEbookOrderFromPayment(
  paymentId: string,
  paymentMaybe?: MpPayment | null
): Promise<{ ok: boolean; orderId?: number; skipped?: boolean }> {
  const payment = paymentMaybe ?? (await fetchMpPayment(paymentId));
  if (!payment) return { ok: false };

  if (payment.status !== "approved") {
    return { ok: true, skipped: true };
  }

  const orderId = parseEbookExternalReference(payment.external_reference);
  if (!orderId) {
    console.error("Pago e-book sin external_reference ebook_", paymentId);
    return { ok: false };
  }

  try {
    const newlyPaid = await serviceRpc<boolean>("mark_ebook_order_paid", {
      p_order_id: orderId,
      p_payment_id: String(paymentId),
    });

    const row = (await serviceGetEbookOrder(orderId)) as {
      status?: string;
      pdf_sent_at?: string | null;
    } | null;
    if (row?.status === "paid" && (newlyPaid || !row.pdf_sent_at)) {
      await fulfillEbookPdfDelivery(orderId, false);
    }

    return { ok: true, orderId };
  } catch (e) {
    console.error("mark_ebook_order_paid:", e);
    return { ok: false };
  }
}

export async function resendEbookPdfEmail(orderId: number): Promise<void> {
  const row = await serviceGetEbookOrder(orderId);
  if (!row || row.status !== "paid") {
    throw new Error("Solo se puede reenviar pedidos pagados");
  }
  await fulfillEbookPdfDelivery(orderId, true);
}

export function isEbookExternalReference(ref: string | undefined): boolean {
  return parseEbookExternalReference(ref) !== null;
}