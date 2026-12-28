/** Lee JSON de una Response o devuelve un mensaje legible si el cuerpo no es JSON. */
export async function parseApiResponse<T extends { error?: string }>(
  res: Response
): Promise<{ data: T | null; error: string | null; raw: string }> {
  const raw = await res.text();
  if (!raw.trim()) {
    return {
      data: null,
      error: res.ok
        ? null
        : `Error ${res.status}${res.statusText ? ` ${res.statusText}` : ""}`,
      raw,
    };
  }

  try {
    const data = JSON.parse(raw) as T;
    if (!res.ok) {
      return {
        data,
        error:
          (typeof data.error === "string" && data.error) ||
          `Error ${res.status}`,
        raw,
      };
    }
    return { data, error: null, raw };
  } catch {
    const snippet = raw.slice(0, 120).replace(/\s+/g, " ");
    return {
      data: null,
      error: res.ok
        ? "Respuesta inválida del servidor"
        : `Error ${res.status}: ${snippet}`,
      raw,
    };
  }
}