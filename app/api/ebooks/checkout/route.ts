import { NextResponse } from "next/server";
import { getEffectivePriceClp } from "@/lib/ebook-pricing";
import {
  createMercadoPagoPreference,
  formatMpError,
} from "@/lib/mercadopago-preference";
import {
  pickMpCheckoutUrl,
  resolveMpBackBase,
  shouldUseMpSandbox,
} from "@/lib/mp-checkout-url";
import {
  serviceGetEbookById,
  serviceInsertEbookOrder,
  serviceUpdateEbookOrder,
} from "@/lib/supabase-service";
import { isValidEmail } from "@/types/delivery";

export async function POST(req: Request) {
  let step = "inicio";
  try {
    const body = await req.json();
    const {
      ebookId,
      customerName,
      customerEmail,
      customerEmailConfirm,
      customerPhone,
      clientOrigin,
    } = body as {
      ebookId: number;
      customerName: string;
      customerEmail: string;
      customerEmailConfirm?: string;
      customerPhone?: string;
      clientOrigin?: string;
    };

    if (!ebookId || Number.isNaN(Number(ebookId))) {
      return NextResponse.json({ error: "E-book inválido" }, { status: 400 });
    }

    if (!customerName?.trim()) {
      return NextResponse.json(
        { error: "Ingresa tu nombre" },
        { status: 400 }
      );
    }

    const email = customerEmail?.trim().toLowerCase() || "";
    const confirm = customerEmailConfirm?.trim().toLowerCase() || email;
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo válido" },
        { status: 400 }
      );
    }
    if (confirm !== email) {
      return NextResponse.json(
        { error: "Los correos no coinciden" },
        { status: 400 }
      );
    }

    step = "ebook";
    const ebook = await serviceGetEbookById(Number(ebookId));
    if (!ebook || ebook.active !== true) {
      return NextResponse.json(
        { error: "Este e-book no está disponible" },
        { status: 404 }
      );
    }

    const amount = getEffectivePriceClp({
      price_clp: Number(ebook.price_clp),
      promo_price_clp:
        ebook.promo_price_clp != null ? Number(ebook.promo_price_clp) : null,
      promo_ends_at: (ebook.promo_ends_at as string | null) ?? null,
    });

    step = "crear-pedido";
    const orderId = await serviceInsertEbookOrder({
      ebook_id: Number(ebookId),
      customer_name: customerName.trim(),
      customer_email: email,
      customer_phone: customerPhone?.trim() || null,
      amount_clp: amount,
      status: "pending",
    });

    if (!orderId) {
      return NextResponse.json(
        { error: "No se pudo crear el pedido" },
        { status: 500 }
      );
    }

    step = "mercado-pago";
    const useSandbox = shouldUseMpSandbox();
    const backBase = resolveMpBackBase(req, clientOrigin, useSandbox);
    const title = String(ebook.title).slice(0, 256);

    const preference = await createMercadoPagoPreference({
      orderId,
      externalReference: `ebook_${orderId}`,
      returnPathPrefix: "/ebooks",
      items: [
        {
          id: `ebook-${ebookId}`,
          title: `E-book: ${title}`,
          quantity: 1,
          unit_price: amount,
          currency_id: "CLP",
        },
      ],
      backBase,
      useSandbox,
    });

    try {
      await serviceUpdateEbookOrder(orderId, {
        mp_preference_id: preference.id,
      });
    } catch (e) {
      console.warn("mp_preference_id e-book:", e);
    }

    const checkoutUrl = pickMpCheckoutUrl(preference, useSandbox);
    if (!checkoutUrl) {
      throw new Error("Mercado Pago no devolvió URL de pago");
    }

    return NextResponse.json({
      order_id: orderId,
      checkout_url: checkoutUrl,
      amount_clp: amount,
    });
  } catch (err) {
    console.error(`ebooks/checkout [${step}]:`, err);
    return NextResponse.json(
      { error: formatMpError(err), step },
      { status: step === "mercado-pago" ? 500 : 500 }
    );
  }
}