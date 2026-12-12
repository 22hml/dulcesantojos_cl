import type { ExperienciaCatalog } from "@/lib/experiencia-wow/types";
import type { CakeConfiguratorSelection } from "@/lib/experiencia/cake-pricing";

export function normalizeSizeId(id: string): string {
  if (id.startsWith("size-p-")) return `p-${id.slice(7)}`;
  if (id.startsWith("size-ej-")) return `ej-${id.slice(8)}`;
  return id;
}

const FLAVOR_MAP: Record<string, string> = {
  "fl-vainilla": "vainilla",
  "fl-chocolate": "chocolate",
  "fl-red": "red-velvet",
  "fl-limon": "limon",
  "fl-catalogo-nutella": "vainilla",
};

const FILLING_MAP: Record<string, string> = {
  "re-mousse": "mousse",
  "re-nutella": "nutella",
  "re-frutos": "frutos",
  "re-ddl": "ddl",
};

export function normalizeFlavorId(id: string): string {
  return FLAVOR_MAP[id] ?? id.replace(/^fl-/, "");
}

export function normalizeFillingId(id: string): string {
  return FILLING_MAP[id] ?? id.replace(/^re-/, "");
}

export function buildServerCakeSelection(
  catalog: ExperienciaCatalog,
  ui: {
    sizeId?: string;
    flavorId?: string;
    fillingId?: string;
    decorId?: string;
    date?: string;
  },
  printImageUrl: string | null
): CakeConfiguratorSelection {
  const decor = catalog.decorStyles.find((d) => d.id === ui.decorId);
  if (!ui.sizeId || !ui.flavorId || !ui.fillingId || !ui.decorId || !ui.date) {
    throw new Error("Selección incompleta");
  }
  return {
    sizeId: normalizeSizeId(ui.sizeId),
    flavorId: normalizeFlavorId(ui.flavorId),
    fillingId: normalizeFillingId(ui.fillingId),
    decorId: ui.decorId,
    decorLabel: decor?.label ?? "Decoración",
    decorImageUrl: decor?.imageUrl,
    printImageUrl: printImageUrl || null,
    deliveryDate: ui.date,
  };
}