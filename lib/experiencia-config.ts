/**
 * Configuración de negocio para experiencia wow (fases 1–3).
 * TODOS los valores numéricos aquí son EJEMPLO hasta que el dueño los reemplace
 * (o vía filas en `experiencia_config` tras aplicar la migración).
 */

export type ExperienciaConfigKey =
  | "lead_time_days_min"
  | "daily_cake_capacity"
  | "deposit_percent"
  | "print_surcharge_clp"
  | "volume_discount_3_pct"
  | "volume_discount_5_pct"
  | "wholesale_tier_10_pct"
  | "wholesale_tier_25_pct";

/** Valores por defecto EJEMPLO — documentados en README / PR. */
export const EXPERIENCIA_CONFIG_EJEMPLO: Record<ExperienciaConfigKey, number> = {
  lead_time_days_min: 3,
  daily_cake_capacity: 8,
  deposit_percent: 40,
  print_surcharge_clp: 12000,
  volume_discount_3_pct: 3,
  volume_discount_5_pct: 5,
  wholesale_tier_10_pct: 8,
  wholesale_tier_25_pct: 12,
};

export type CakeSizeOption = {
  id: string;
  label: string;
  priceBase: number;
  servings?: string;
  /** id producto catálogo si aplica */
  productId?: number;
};

export type CakeOption = {
  id: string;
  label: string;
  priceDelta: number;
};

/** Bizcochos / rellenos EJEMPLO (sin SKU en catálogo). */
export const CAKE_FLAVORS_EJEMPLO: CakeOption[] = [
  { id: "vainilla", label: "Bizcocho vainilla", priceDelta: 0 },
  { id: "chocolate", label: "Bizcocho chocolate", priceDelta: 0 },
  { id: "red-velvet", label: "Red velvet", priceDelta: 4000 },
  { id: "limon", label: "Limón", priceDelta: 2000 },
];

export const CAKE_FILLINGS_EJEMPLO: CakeOption[] = [
  { id: "mousse", label: "Mousse de chocolate", priceDelta: 0 },
  { id: "nutella", label: "Nutella", priceDelta: 5000 },
  { id: "frutos", label: "Frutos rojos", priceDelta: 6000 },
  { id: "ddl", label: "Dulce de leche", priceDelta: 3000 },
];

export const CAKE_SIZE_FALLBACK_EJEMPLO: CakeSizeOption[] = [
  {
    id: "ej-20",
    label: "Redonda 20 cm (EJEMPLO)",
    priceBase: 32000,
    servings: "8–10 porciones",
  },
  {
    id: "ej-25",
    label: "Redonda 25 cm (EJEMPLO)",
    priceBase: 45000,
    servings: "15–18 porciones",
  },
];

export function getConfigNumber(
  key: ExperienciaConfigKey,
  dbOverrides?: Partial<Record<ExperienciaConfigKey, number>>
): number {
  const fromDb = dbOverrides?.[key];
  if (typeof fromDb === "number" && !Number.isNaN(fromDb)) return fromDb;
  return EXPERIENCIA_CONFIG_EJEMPLO[key];
}

export function computeDeposit(totalQuote: number, depositPercent: number) {
  return Math.round((totalQuote * depositPercent) / 100);
}

export function applyVolumeDiscount(
  lineTotal: number,
  packCount: number,
  cfg: {
    vol3: number;
    vol5: number;
  }
): { total: number; label: string | null } {
  if (packCount >= 5) {
    const pct = cfg.vol5;
    return {
      total: Math.round(lineTotal * (1 - pct / 100)),
      label: `−${pct}% volumen (EJEMPLO)`,
    };
  }
  if (packCount >= 3) {
    const pct = cfg.vol3;
    return {
      total: Math.round(lineTotal * (1 - pct / 100)),
      label: `−${pct}% volumen (EJEMPLO)`,
    };
  }
  return { total: lineTotal, label: null };
}

export function applyWholesaleTier(
  unitPrice: number,
  qty: number,
  cfg: { t10: number; t25: number }
): { unit: number; label: string } {
  if (qty >= 25) {
    return {
      unit: Math.round(unitPrice * (1 - cfg.t25 / 100)),
      label: `Mayorista −${cfg.t25}% (EJEMPLO)`,
    };
  }
  if (qty >= 10) {
    return {
      unit: Math.round(unitPrice * (1 - cfg.t10 / 100)),
      label: `Mayorista −${cfg.t10}% (EJEMPLO)`,
    };
  }
  return { unit: unitPrice, label: "Precio catálogo" };
}