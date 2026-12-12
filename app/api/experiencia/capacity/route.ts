import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { getConfigNumber } from "@/lib/experiencia-config";
import { loadExperienciaConfigOverrides } from "@/lib/experiencia/load-config";
import { serviceRpc } from "@/lib/supabase-service";

export async function GET(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const date = new URL(req.url).searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Fecha inválida" }, { status: 400 });
  }

  const cfg = await loadExperienciaConfigOverrides();
  const capacity = getConfigNumber("daily_cake_capacity", cfg);
  const leadDays = getConfigNumber("lead_time_days_min", cfg);

  let used = 0;
  let available = true;
  try {
    used = await serviceRpc<number>("count_cake_orders_for_date", {
      p_date: date,
    });
    available = await serviceRpc<boolean>("is_cake_date_available", {
      p_date: date,
    });
  } catch {
    available = true;
    used = 0;
  }

  return NextResponse.json({
    date,
    used,
    capacity,
    available,
    lead_days_min: leadDays,
    config_ejemplo: true,
  });
}