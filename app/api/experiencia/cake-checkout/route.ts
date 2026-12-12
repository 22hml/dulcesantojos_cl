import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { loadExperienciaConfigOverrides } from "@/lib/experiencia/load-config";
import {
  buildSizeOptions,
  priceCakeSelection,
  type CakeConfiguratorSelection,
} from "@/lib/experiencia/cake-pricing";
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
  serviceGetProductsByMode,
  serviceInsertOrder,
  serviceRpc,
  serviceUpdateOrder,
} from "@/lib/supabase-service";
import { isValidEmail } from "@/types/delivery";
import { getConfigNumber } from "@/lib/experiencia-config";

export async function POST(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const {
      selection,
      customerName,
      customerPhone,
      customerEmail,
      deliveryType,
      address,
      comuna,
      observaciones,
      clientOrigin,
    } = body as {
      selection: CakeConfiguratorSelection;
      customerName: string;
      customerPhone: string;
      customerEmail: string;
      deliveryType: "retiro" | "despacho" | "region";
      address?: string;
      comuna?: string;
      observaciones?: string;
      clientOrigin?: string;
    };

    if (!customerName?.trim() || !customerPhone?.trim()) {
      return NextResponse.json({ error: "Nombre y teléfono requeridos" }, { status: 400 });
    }
    if (!customerEmail?.trim() || !isValidEmail(customerEmail.trim())) {
      return NextResponse.json({ error: "Email inválido" }, { status: 400 });
    }
    if (!selection?.deliveryDate) {
      return NextResponse.json({ error: "Elige fecha de entrega" }, { status: 400 });
    }

    const cfg = await loadExperienciaConfigOverrides();
    const leadDays = getConfigNumber("lead_time_days_min", cfg);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + leadDays);
    if (selection.deliveryDate < minDate.toISOString().slice(0, 10)) {
      return NextResponse.json(
        { error: `Anticipación mínima ${leadDays} días (EJEMPLO hasta reemplazar config)` },
        { status: 400 }
      );
    }

    const pasteleria = await serviceGetProductsByMode("pasteleria");
    const sizeOptions = buildSizeOptions(pasteleria);
    const priced = priceCakeSelection(selection, sizeOptions, cfg);

    const cakeConfig = {
      ...selection,
      pricing: priced,
      config_ejemplo_note:
        "Valores de recargos/plazos pueden ser EJEMPLO; ver experiencia_config",
    };

    let orderId: number | null = null;
    try {
      orderId = await serviceRpc<number>("create_cake_deposit_order", {
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_customer_email: customerEmail.trim(),
        p_delivery_type: deliveryType,
        p_address: address?.trim() || null,
        p_comuna: comuna?.trim() || null,
        p_delivery_date: selection.deliveryDate,
        p_total_quote: priced.totalQuote,
        p_deposit_amount: priced.deposit,
        p_balance_due: priced.balanceDue,
        p_cake_config: cakeConfig,
        p_observaciones: observaciones?.trim() || null,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("capacity_exceeded")) {
        return NextResponse.json(
          { error: "No hay cupos para esa fecha" },
          { status: 409 }
        );
      }
      orderId = await serviceInsertOrder({
        status: "pending",
        order_kind: "cake_deposit",
        delivery_type: deliveryType,
        address: address?.trim() || null,
        comuna: comuna?.trim() || null,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        observaciones: observaciones?.trim() || null,
        subtotal: priced.deposit,
        delivery_cost: 0,
        total: priced.deposit,
        total_quote: priced.totalQuote,
        deposit_amount: priced.deposit,
        balance_due: priced.balanceDue,
        delivery_date: selection.deliveryDate,
        cake_config: cakeConfig,
        items: [
          {
            id: 0,
            name: "Torta a pedido (abono)",
            qty: 1,
            price: priced.deposit,
          },
        ],
      });
    }

    if (!orderId) {
      return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });
    }

    const useSandbox = shouldUseMpSandbox();
    const backBase = resolveMpBackBase(req, clientOrigin, useSandbox);
    const preference = await createMercadoPagoPreference({
      orderId,
      items: [
        {
          id: "cake-deposit",
          title: `Abono torta a pedido #${orderId}`,
          quantity: 1,
          unit_price: priced.deposit,
          currency_id: "CLP",
        },
      ],
      backBase,
      useSandbox,
    });

    await serviceUpdateOrder(orderId, { mp_preference_id: preference.id });
    const checkoutUrl = pickMpCheckoutUrl(preference, useSandbox);
    if (!checkoutUrl) {
      return NextResponse.json({ error: "Mercado Pago sin URL" }, { status: 500 });
    }

    return NextResponse.json({
      order_id: orderId,
      checkout_url: checkoutUrl,
      deposit: priced.deposit,
      balance_due: priced.balanceDue,
      total_quote: priced.totalQuote,
    });
  } catch (err) {
    return NextResponse.json(
      { error: formatMpError(err) },
      { status: 500 }
    );
  }
}