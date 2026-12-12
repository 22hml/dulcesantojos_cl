import type { Product } from "@/types";
import {
  CAKE_FILLINGS_EJEMPLO,
  CAKE_FLAVORS_EJEMPLO,
  CAKE_SIZE_FALLBACK_EJEMPLO,
  type CakeSizeOption,
  computeDeposit,
  getConfigNumber,
  type ExperienciaConfigKey,
} from "@/lib/experiencia-config";
import {
  normalizeFillingId,
  normalizeFlavorId,
  normalizeSizeId,
} from "@/lib/experiencia/selection-map";

export type CakeConfiguratorSelection = {
  sizeId: string;
  flavorId: string;
  fillingId: string;
  decorId: string;
  decorLabel: string;
  decorImageUrl?: string;
  printImageUrl?: string | null;
  deliveryDate: string;
};

export function buildSizeOptions(products: Product[]): CakeSizeOption[] {
  const fromCatalog = products
    .filter((p) => p.mode === "pasteleria" && p.image_url && p.active !== false)
    .map((p) => ({
      id: `p-${p.id}`,
      label: p.name.trim(),
      priceBase: p.price,
      servings: undefined,
      productId: p.id,
    }));
  return [...fromCatalog, ...CAKE_SIZE_FALLBACK_EJEMPLO];
}

export function priceCakeSelection(
  selection: Partial<CakeConfiguratorSelection>,
  sizeOptions: CakeSizeOption[],
  cfg: Partial<Record<ExperienciaConfigKey, number>>
) {
  const sizeId = selection.sizeId
    ? normalizeSizeId(selection.sizeId)
    : undefined;
  const flavorId = selection.flavorId
    ? normalizeFlavorId(selection.flavorId)
    : undefined;
  const fillingId = selection.fillingId
    ? normalizeFillingId(selection.fillingId)
    : undefined;

  const size = sizeOptions.find((s) => s.id === sizeId);
  const flavor = CAKE_FLAVORS_EJEMPLO.find((f) => f.id === flavorId);
  const filling = CAKE_FILLINGS_EJEMPLO.find((f) => f.id === fillingId);
  const printFee = selection.printImageUrl
    ? getConfigNumber("print_surcharge_clp", cfg)
    : 0;
  const decorDelta = 0;
  const totalQuote =
    (size?.priceBase ?? 0) +
    (flavor?.priceDelta ?? 0) +
    (filling?.priceDelta ?? 0) +
    decorDelta +
    printFee;
  const depositPercent = getConfigNumber("deposit_percent", cfg);
  const deposit = computeDeposit(totalQuote, depositPercent);
  return {
    totalQuote,
    deposit,
    balanceDue: Math.max(0, totalQuote - deposit),
    printFee,
  };
}