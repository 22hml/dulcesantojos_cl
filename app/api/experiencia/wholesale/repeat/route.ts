import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { getWholesaleAccountIdFromCookie } from "@/lib/experiencia/wholesale-session";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST() {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const accountId = await getWholesaleAccountIdFromCookie();
  if (!accountId) {
    return NextResponse.json({ error: "Sesión mayorista requerida" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: account } = await supabase
    .from("wholesale_accounts")
    .select("email,status")
    .eq("id", accountId)
    .maybeSingle();

  if (!account || account.status !== "approved") {
    return NextResponse.json({ error: "Cuenta no aprobada" }, { status: 403 });
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("id,items,created_at,total")
    .eq("customer_email", account.email)
    .eq("status", "paid")
    .order("created_at", { ascending: false })
    .limit(1);

  const last = orders?.[0];
  if (!last) {
    return NextResponse.json({
      ok: true,
      message: "Sin pedidos pagados previos (demo listo para carrito)",
      items: [],
    });
  }

  return NextResponse.json({
    ok: true,
    order_id: last.id,
    items: last.items,
    note: "UI: agregar items al carrito en cliente",
  });
}