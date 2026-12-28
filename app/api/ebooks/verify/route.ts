import { NextResponse } from "next/server";
import { confirmEbookOrderFromPayment } from "@/lib/ebook-mp-order";
import { fetchMpPayment } from "@/lib/mp-payment";
import { parseEbookExternalReference } from "@/lib/supabase-service";

/** Verificación post-pago (retorno desde MP) además del webhook. */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const paymentId = String(body.paymentId ?? body.payment_id ?? "").trim();
    const orderIdRaw = body.orderId ?? body.external_reference;

    if (!paymentId) {
      return NextResponse.json(
        { error: "Falta payment_id" },
        { status: 400 }
      );
    }

    const payment = await fetchMpPayment(paymentId);
    if (!payment) {
      return NextResponse.json(
        { error: "No se pudo verificar el pago" },
        { status: 502 }
      );
    }

    const ebookOrderId = parseEbookExternalReference(payment.external_reference);
    if (!ebookOrderId) {
      return NextResponse.json(
        { error: "Pago no corresponde a un e-book" },
        { status: 400 }
      );
    }

    if (orderIdRaw != null) {
      const expected = Number(orderIdRaw);
      if (!Number.isNaN(expected) && expected !== ebookOrderId) {
        return NextResponse.json(
          { error: "Pedido no coincide" },
          { status: 400 }
        );
      }
    }

    const result = await confirmEbookOrderFromPayment(paymentId, payment);

    return NextResponse.json({
      ok: result.ok,
      status: payment.status,
      order_id: ebookOrderId,
      approved: payment.status === "approved",
    });
  } catch (e) {
    console.error("ebooks/verify:", e);
    return NextResponse.json(
      { error: "Error al verificar pago" },
      { status: 500 }
    );
  }
}