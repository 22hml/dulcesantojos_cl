/**
 * Muestra la sección Navidad en el home.
 * Desactivar con NEXT_PUBLIC_SHOW_NAVIDAD=false o esperar fuera del rango (15 nov – 6 ene).
 */
export function isNavidadSeasonActive(now: Date = new Date()): boolean {
  const override = process.env.NEXT_PUBLIC_SHOW_NAVIDAD?.trim().toLowerCase();
  if (override === "true") return true;
  if (override === "false") return false;

  const month = now.getMonth();
  const day = now.getDate();

  if (month === 10 && day >= 15) return true;
  if (month === 11) return true;
  if (month === 0 && day <= 6) return true;
  return false;
}