import type { Product } from "@/types";
import { EXPERIENCIA_CONFIG_EJEMPLO } from "@/lib/experiencia-config";
import type { ExperienciaCatalog, DecorStyleOption, ConfigOption } from "./types";

const TAG_EJEMPLO = "EJEMPLO";

function ejemplo(
  partial: Omit<ConfigOption, "origin"> & { origin?: never }
): ConfigOption {
  return {
    ...partial,
    origin: "ejemplo",
    subtitle: partial.subtitle
      ? `${partial.subtitle} · ${TAG_EJEMPLO}`
      : TAG_EJEMPLO,
  };
}

function fromProduct(p: Product, servings?: string): ConfigOption | null {
  if (!p.image_url) return null;
  return {
    id: `p-${p.id}`,
    label: p.name.trim(),
    subtitle: servings
      ? `${servings} · desde catálogo web`
      : "Precio publicado en catálogo",
    priceDelta: p.price,
    origin: "catalogo",
    imageUrl: p.image_url,
    servings,
  };
}

function parseServings(name: string): string | undefined {
  const m = name.match(/(\d+)\s*[-–]\s*(\d+)\s*p/i);
  if (m) return `${m[1]}–${m[2]} porciones`;
  const m2 = name.match(/(\d+)\s*p/i);
  if (m2) return `~${m2[1]} porciones`;
  return undefined;
}

export function buildExperienciaCatalog(
  products: Product[],
  heroImage: string
): ExperienciaCatalog {
  const pasteleria = products.filter(
    (p) => p.mode === "pasteleria" && p.active !== false && p.image_url
  );

  const decorStyles: DecorStyleOption[] = pasteleria
    .map((p) => {
      const opt = fromProduct(p, parseServings(p.name));
      if (!opt?.imageUrl) return null;
      return { ...opt, imageUrl: opt.imageUrl } as DecorStyleOption;
    })
    .filter(Boolean) as DecorStyleOption[];

  const catalogSizes: ConfigOption[] = pasteleria.map((p) => {
    const servings = parseServings(p.name) ?? "Consultar porciones";
    return {
      id: `size-p-${p.id}`,
      label: p.name.trim(),
      subtitle: `${servings} · precio catálogo`,
      priceDelta: p.price,
      origin: "catalogo",
      imageUrl: p.image_url ?? undefined,
      servings,
    };
  });

  const sizeOptions: ConfigOption[] = [
    ...catalogSizes,
    ejemplo({
      id: "size-ej-20",
      label: "Redonda 20 cm",
      subtitle: "8–10 porciones · referencia de cotización",
      priceDelta: 32000,
      servings: "8–10 porciones",
    }),
    ejemplo({
      id: "size-ej-25",
      label: "Redonda 25 cm",
      subtitle: "15–18 porciones · referencia de cotización",
      priceDelta: 45000,
      servings: "15–18 porciones",
    }),
  ];

  const cakeFlavors: ConfigOption[] = [
    ejemplo({
      id: "fl-vainilla",
      label: "Bizcocho vainilla",
      priceDelta: 0,
    }),
    ejemplo({
      id: "fl-chocolate",
      label: "Bizcocho chocolate",
      priceDelta: 0,
    }),
    ejemplo({
      id: "fl-red",
      label: "Red velvet",
      priceDelta: 4000,
    }),
    ejemplo({
      id: "fl-limon",
      label: "Limón",
      priceDelta: 2000,
    }),
  ];

  const fillings: ConfigOption[] = [
    ejemplo({
      id: "re-mousse",
      label: "Mousse de chocolate",
      priceDelta: 0,
    }),
    ejemplo({
      id: "re-nutella",
      label: "Nutella",
      priceDelta: 5000,
    }),
    ejemplo({
      id: "re-frutos",
      label: "Frutos rojos",
      priceDelta: 6000,
    }),
    ejemplo({
      id: "re-ddl",
      label: "Dulce de leche",
      priceDelta: 3000,
    }),
  ];

  if (pasteleria.some((p) => /nutella/i.test(p.name))) {
    cakeFlavors.unshift({
      id: "fl-catalogo-nutella",
      label: "Vainilla + Nutella (como Rosas Vainilla)",
      subtitle: "Inspirado en producto de catálogo",
      priceDelta: 0,
      origin: "catalogo",
    });
  }

  return {
    heroImage,
    sizeOptions,
    cakeFlavors,
    fillings,
    decorStyles:
      decorStyles.length > 0
        ? decorStyles
        : [
            ejemplo({
              id: "dec-placeholder",
              label: "Estilo a definir",
              priceDelta: 0,
              imageUrl: heroImage,
            }) as DecorStyleOption,
          ],
    leadTimeDaysMin: EXPERIENCIA_CONFIG_EJEMPLO.lead_time_days_min,
    depositPercent: EXPERIENCIA_CONFIG_EJEMPLO.deposit_percent,
    depositPercentOrigin: "ejemplo",
    printSurchargeClp: EXPERIENCIA_CONFIG_EJEMPLO.print_surcharge_clp,
  };
}

export function formatCLP(n: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(n);
}