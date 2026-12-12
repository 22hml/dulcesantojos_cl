import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";
import type { ExperienciaConfigKey } from "@/lib/experiencia-config";

const KEYS: ExperienciaConfigKey[] = [
  "lead_time_days_min",
  "daily_cake_capacity",
  "deposit_percent",
  "print_surcharge_clp",
  "volume_discount_3_pct",
  "volume_discount_5_pct",
  "wholesale_tier_10_pct",
  "wholesale_tier_25_pct",
];

export async function GET() {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("experiencia_config").select("*");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ rows: data ?? [] });
}

export async function PATCH(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json();
  const key = String(body.key || "") as ExperienciaConfigKey;
  const value = Number(body.value_numeric);
  if (!KEYS.includes(key) || Number.isNaN(value)) {
    return NextResponse.json({ error: "Clave o valor inválido" }, { status: 400 });
  }
  const isEjemplo = body.is_ejemplo !== false;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("experiencia_config")
    .upsert({
      key,
      value_numeric: Math.round(value),
      is_ejemplo: isEjemplo,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ row: data });
}