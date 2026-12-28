import { EBOOK_EMAIL_ATTACH_MAX_BYTES } from "@/lib/ebook-pdf-storage";
import {
  buildSignedEbookPdfUrl,
  downloadEbookPdf,
  getEbookPdfByteSize,
  sendEbookDeliveryEmail,
} from "@/lib/ebook-email";
import type { MpPayment } from "@/lib/mp-payment";
import { fetchMpPayment } from "@/lib/mp-payment";
import {
  parseEbookCheckoutReference,
  type EbookCheckoutReference,
} from "@/lib/ebook-external-ref";
import {
  fulfillEbookOrdersAfterShopPayment,
  serviceGetEbookOrder,
  serviceListEbookOrdersByShopOrder,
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
    const byteSize = await getEbookPdfByteSize(pdfPath);
    const pdfBuffer =
      byteSize != null && byteSize <= EBOOK_EMAIL_ATTACH_MAX_BYTES
        ? await downloadEbookPdf(pdfPath)
        : null;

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

async function confirmEbookOrdersFromReference(
  paymentId: string,
  parsed: EbookCheckoutReference
): Promise<{ ok: boolean; orderId?: number }> {
  const orderIds =
    parsed.kind === "single" ? [parsed.orderId] : parsed.orderIds;

  try {
    let primaryId = orderIds[0];
    for (const orderId of orderIds) {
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
      if (newlyPaid) primaryId = orderId;
    }

    return { ok: true, orderId: primaryId };
  } catch (e) {
    console.error("mark_ebook_order_paid:", e);
    return { ok: false };
  }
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

  const parsed = parseEbookCheckoutReference(payment.external_reference);
  if (!parsed) {
    console.error("Pago e-book sin external_reference válido", paymentId);
    return { ok: false };
  }

  const result = await confirmEbookOrdersFromReference(paymentId, parsed);
  return { ...result, skipped: false };
}

export async function resendEbookPdfEmail(orderId: number): Promise<void> {
  const row = await serviceGetEbookOrder(orderId);
  if (!row || row.status !== "paid") {
    throw new Error("Solo se puede reenviar pedidos pagados");
  }
  await fulfillEbookPdfDelivery(orderId, true);
}

export { isEbookExternalReference } from "@/lib/ebook-external-ref";

export async function fulfillEbookOrdersForShopOrder(
  shopOrderId: number,
  paymentId: string
): Promise<void> {
  await fulfillEbookOrdersAfterShopPayment(shopOrderId, paymentId);
  const orders = await serviceListEbookOrdersByShopOrder(shopOrderId);
  for (const row of orders) {
    if (row.status === "paid") {
      await fulfillEbookPdfDelivery(row.id, false);
    }
  }
}