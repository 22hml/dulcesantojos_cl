/**
 * Llamadas directas a PostgREST con service_role (evita problemas de RLS con el SDK).
 */

import {
  parseEbookCheckoutReference,
  type EbookCheckoutReference,
} from "@/lib/ebook-external-ref";

function getServiceConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local"
    );
  }
  if (key.startsWith("eyJ") === false) {
    // ok
  }
  return { url, key };
}

export async function serviceRpc<T>(
  functionName: string,
  body: Record<string, unknown>
): Promise<T> {
  const { url, key } = getServiceConfig();
  const res = await fetch(`${url}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const err = data as { message?: string; code?: string };
    throw new Error(
      err?.message ||
        `Supabase RPC ${functionName} falló (${res.status})`
    );
  }

  return data as T;
}

export async function serviceGetProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];

  const { url, key } = getServiceConfig();
  const list = Array.from(new Set(ids)).join(",");
  const res = await fetch(
    `${url}/rest/v1/products?id=in.(${list})&select=id,name,stock,active,price,discount_pct`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(err?.message || `No se pudo leer productos (${res.status})`);
  }

  return (await res.json()) as {
    id: number;
    name: string;
    stock: number;
    active: boolean;
    price: number;
    discount_pct: number | null;
  }[];
}

export async function serviceInsertOrder(row: Record<string, unknown>) {
  const { url, key } = getServiceConfig();
  const res = await fetch(`${url}/rest/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });

  const data = await res.json();
  if (!res.ok) {
    const err = data as { message?: string; code?: string };
    throw new Error(
      err?.message || `No se pudo insertar pedido (${res.status})`
    );
  }

  const rows = data as { id: number }[];
  return rows[0]?.id;
}

export async function serviceGetOrder(orderId: number) {
  const { url, key } = getServiceConfig();
  const res = await fetch(
    `${url}/rest/v1/orders?id=eq.${orderId}&select=*&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    }
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(err?.message || `No se pudo leer pedido (${res.status})`);
  }

  const rows = (await res.json()) as Record<string, unknown>[];
  const row = rows[0];
  if (!row) return null;

  return row as {
    id: number;
    status: string;
    mp_payment_id: string | null;
    delivery_type: "despacho" | "retiro" | "region";
    address: string | null;
    comuna: string | null;
    customer_name: string | null;
    customer_phone: string | null;
    customer_email: string | null;
    observaciones: string | null;
    subtotal: number;
    delivery_cost: number;
    total: number;
    coupon_id: number | null;
    coupon_code: string | null;
    coupon_discount: number | null;
    items: { id: number; name: string; qty: number; price: number }[];
    created_at: string;
  };
}

export async function serviceGetOrderByPaymentId(paymentId: string) {
  const { url, key } = getServiceConfig();
  const encodedPaymentId = encodeURIComponent(paymentId);
  const res = await fetch(
    `${url}/rest/v1/orders?mp_payment_id=eq.${encodedPaymentId}&select=id,status,mp_payment_id&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    }
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(err?.message || `No se pudo leer pedido (${res.status})`);
  }

  const rows = (await res.json()) as {
    id: number;
    status: string;
    mp_payment_id: string | null;
  }[];
  return rows[0] ?? null;
}

/** Actualiza pedido por REST (orders tiene RLS desactivado en fix-orders-rls.sql) */
export async function serviceUpdateOrder(
  orderId: number,
  fields: Record<string, unknown>
) {
  const { url, key } = getServiceConfig();
  const res = await fetch(`${url}/rest/v1/orders?id=eq.${orderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(fields),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(err?.message || `No se pudo actualizar pedido (${res.status})`);
  }
}

export async function serviceInsertEbookOrder(row: Record<string, unknown>) {
  const { url, key } = getServiceConfig();
  const res = await fetch(`${url}/rest/v1/ebook_orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });

  const data = await res.json();
  if (!res.ok) {
    const err = data as { message?: string };
    throw new Error(
      err?.message || `No se pudo crear pedido e-book (${res.status})`
    );
  }

  const rows = data as { id: number }[];
  return rows[0]?.id;
}

export async function serviceGetEbookOrder(orderId: number) {
  const { url, key } = getServiceConfig();
  const res = await fetch(
    `${url}/rest/v1/ebook_orders?id=eq.${orderId}&select=*,ebooks(id,title,slug,cover_url,pdf_path)&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    }
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(
      err?.message || `No se pudo leer pedido e-book (${res.status})`
    );
  }

  const rows = (await res.json()) as Record<string, unknown>[];
  return rows[0] ?? null;
}

export async function serviceUpdateEbookOrder(
  orderId: number,
  fields: Record<string, unknown>
) {
  const { url, key } = getServiceConfig();
  const res = await fetch(`${url}/rest/v1/ebook_orders?id=eq.${orderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(fields),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(
      err?.message || `No se pudo actualizar pedido e-book (${res.status})`
    );
  }
}

export async function serviceGetEbookById(ebookId: number) {
  const { url, key } = getServiceConfig();
  const res = await fetch(
    `${url}/rest/v1/ebooks?id=eq.${ebookId}&select=*&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    }
  );

  if (!res.ok) return null;
  const rows = (await res.json()) as Record<string, unknown>[];
  return rows[0] ?? null;
}

export { parseEbookCheckoutReference, type EbookCheckoutReference };

/** @deprecated Usar parseEbookCheckoutReference */
export function parseEbookExternalReference(
  ref: string | undefined
): number | null {
  const parsed = parseEbookCheckoutReference(ref);
  if (!parsed) return null;
  if (parsed.kind === "single") return parsed.orderId;
  return parsed.orderIds[0] ?? null;
}

export async function serviceListEbookOrdersByShopOrder(shopOrderId: number) {
  const { url, key } = getServiceConfig();
  const res = await fetch(
    `${url}/rest/v1/ebook_orders?shop_order_id=eq.${shopOrderId}&select=id,status`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    }
  );
  if (!res.ok) return [];
  return (await res.json()) as { id: number; status: string }[];
}

export async function fulfillEbookOrdersAfterShopPayment(
  shopOrderId: number,
  paymentId: string
) {
  const { url, key } = getServiceConfig();
  const res = await fetch(
    `${url}/rest/v1/ebook_orders?shop_order_id=eq.${shopOrderId}&status=eq.pending`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        status: "paid",
        mp_payment_id: paymentId,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data as { message?: string };
    throw new Error(
      err?.message ||
        `No se pudieron marcar pedidos e-book del pedido ${shopOrderId}`
    );
  }
}
