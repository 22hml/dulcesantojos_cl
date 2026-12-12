export type WowConcept = "a" | "b";

export type ConfigStepId =
  | "tamano"
  | "bizcocho"
  | "relleno"
  | "decoracion"
  | "impresion"
  | "fecha"
  | "resumen";

export type CatalogOrigin = "catalogo" | "ejemplo";

export type ConfigOption = {
  id: string;
  label: string;
  subtitle?: string;
  priceDelta: number;
  origin: CatalogOrigin;
  imageUrl?: string;
  servings?: string;
};

export type DecorStyleOption = ConfigOption & {
  imageUrl: string;
};

export type ExperienciaCatalog = {
  heroImage: string;
  sizeOptions: ConfigOption[];
  cakeFlavors: ConfigOption[];
  fillings: ConfigOption[];
  decorStyles: DecorStyleOption[];
  leadTimeDaysMin: number;
  depositPercent: number;
  depositPercentOrigin: CatalogOrigin;
  printSurchargeClp: number;
};