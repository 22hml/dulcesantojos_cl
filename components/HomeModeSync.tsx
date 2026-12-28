"use client";

import { useEffect } from "react";
import { useShopMode, type CatalogShopMode } from "@/context/ShopModeContext";

function parseCatalogMode(
  raw: string | string[] | undefined
): CatalogShopMode | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "pasteleria" || value === "shop") return value;
  return null;
}

export default function HomeModeSync({
  modeParam,
}: {
  modeParam?: string | string[];
}) {
  const { setMode, scrollToCatalog } = useShopMode();

  useEffect(() => {
    const parsed = parseCatalogMode(modeParam);
    if (!parsed) return;
    setMode(parsed);
    const t = window.setTimeout(() => scrollToCatalog(), 80);
    return () => window.clearTimeout(t);
  }, [modeParam, setMode, scrollToCatalog]);

  return null;
}