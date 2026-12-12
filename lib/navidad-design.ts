export type NavidadDesignVariant = "a" | "b" | "c";

export const NAVIDAD_DESIGN_QUERY = "navidadDiseno";

export const NAVIDAD_VARIANTS: Record<
  NavidadDesignVariant,
  { label: string; descriptionEs: string }
> = {
  a: {
    label: "Elegante",
    descriptionEs:
      "Guirnalda dorada discreta, nieve suave y galería limpia — look premium sin saturar.",
  },
  b: {
    label: "Festivo",
    descriptionEs:
      "Más color navideño, luces en el hero y marco festivo en la galería de tortas.",
  },
  c: {
    label: "Balanceado",
    descriptionEs:
      "Entre A y B: copos moderados, luces tenues y cinta decorativa en la sección Navidad.",
  },
};

export function parseNavidadDesignVariant(
  raw: string | null | undefined
): NavidadDesignVariant {
  const v = raw?.trim().toLowerCase();
  if (v === "b" || v === "festivo") return "b";
  if (v === "c" || v === "balance") return "c";
  return "a";
}

export function isNavidadDesignEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_NAVIDAD_DESIGN?.trim().toLowerCase();
  return flag !== "false";
}