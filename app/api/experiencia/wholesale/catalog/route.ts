import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { applyWholesaleTier } from "@/lib/experiencia-config";
import { loadExperienciaConfigOverrides } from "@/lib/experiencia/load-config";
import { getConfigNumber } from "@/lib/experiencia-config";
import { getWholesaleAccountIdFromCookie } from "@/lib/experiencia/wholesale-session";
import { createAdminClient } from "@/lib/supabase-admin";
import { serviceGetProductsByMode } from "@/lib/supabase-service";

export async function GET(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const accountId = await getWholesaleAccountIdFromCookie();
  if (!accountId) {
    return NextResponse.json({ error: "Inicia sesión mayorista" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: account } = await supabase
    .from("wholesale_accounts")
    .select("id,business_name,status,email")
    .eq("id", accountId)
    .maybeSingle();

  if (!account || account.status !== "approved") {
    return NextResponse.json({ error: "Cuenta no aprobada" }, { status: 403 });
  }

  const qty = Math.max(
    1,
    Number(new URL(req.url).searchParams.get("qty") || "10")
  );

  const cfg = await loadExperienciaConfigOverrides();
  const tierCfg = {
    t10: getConfigNumber("wholesale_tier_10_pct", cfg),
    t25: getConfigNumber("wholesale_tier_25_pct", cfg),
  };

  const products = await serviceGetProductsByMode("shop");
  const cajas = products.filter(
    (p) =>
      p.active !== false &&
      (p.category?.toLowerCase().includes("caja") ||
        /caja/i.test(p.name) ||
        p.highlight === "Mayorista")
  );

  const lines = cajas.slice(0, 24).map((p) => {
    const { unit, label } = applyWholesaleTier(p.price, qty, tierCfg);
    return {
      ...p,
      catalog_price: p.price,
      wholesale_unit: unit,
      tier_label: label,
      qty_example: qty,
    };
  });

  return NextResponse.json({
    account: {
      business_name: account.business_name,
      email: account.email,
    },
    lines,
    config_ejemplo: true,
  });
}