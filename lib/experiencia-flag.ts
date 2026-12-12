/** Activa home + flujos de experiencia (fases 1–3). Por defecto desactivado. */
export function isExperienciaWowEnabled(): boolean {
  const v = process.env.NEXT_PUBLIC_EXPERIENCIA_WOW?.trim().toLowerCase();
  return v === "true" || v === "1" || v === "yes";
}