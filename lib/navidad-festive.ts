/** Decoración festiva (opción B): desactivar con NEXT_PUBLIC_NAVIDAD_DESIGN=false */
export function isNavidadFestiveEnabled(): boolean {
  return process.env.NEXT_PUBLIC_NAVIDAD_DESIGN?.trim().toLowerCase() !== "false";
}