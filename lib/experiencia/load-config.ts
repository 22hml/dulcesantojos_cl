import {
  EXPERIENCIA_CONFIG_EJEMPLO,
  type ExperienciaConfigKey,
} from "@/lib/experiencia-config";

/** Lee overrides desde PostgREST (service); si falla, usa EJEMPLO en código. */
export async function loadExperienciaConfigOverrides(): Promise<
  Partial<Record<ExperienciaConfigKey, number>>
> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return {};

  try {
    const res = await fetch(
      `${url}/rest/v1/experiencia_config?select=key,value_numeric`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return {};
    const rows = (await res.json()) as { key: string; value_numeric: number }[];
    const out: Partial<Record<ExperienciaConfigKey, number>> = {};
    for (const row of rows) {
      if (row.key in EXPERIENCIA_CONFIG_EJEMPLO) {
        out[row.key as ExperienciaConfigKey] = row.value_numeric;
      }
    }
    return out;
  } catch {
    return {};
  }
}