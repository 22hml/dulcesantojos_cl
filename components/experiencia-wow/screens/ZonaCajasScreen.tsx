"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import {
  EXPERIENCIA_CONFIG_EJEMPLO,
  applyVolumeDiscount,
} from "@/lib/experiencia-config";
import { formatCLP } from "@/lib/experiencia-wow/catalog";
import { setLineMetaForProduct } from "@/lib/experiencia/line-meta";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import { cajaProducts } from "@/lib/experiencia-wow/shop-data";

const USES = [
  { id: "torta", label: "Torta", emoji: "🎂" },
  { id: "cupcakes", label: "Cupcakes", emoji: "🧁" },
  { id: "alfajores", label: "Alfajores", emoji: "🍪" },
] as const;

const VOL_CFG = {
  vol3: EXPERIENCIA_CONFIG_EJEMPLO.volume_discount_3_pct,
  vol5: EXPERIENCIA_CONFIG_EJEMPLO.volume_discount_5_pct,
};

type Props = {
  products: Product[];
  view: "finder" | "producto";
};

export default function ZonaCajasScreen({ products, view }: Props) {
  const cajas = useMemo(() => cajaProducts(products), [products]);
  const { addItem, setQty, openCart } = useCart();
  const [use, setUse] = useState<(typeof USES)[number]["id"]>("torta");
  const picked = cajas[0]?.id ?? 0;
  const [qty, setQtyLocal] = useState(2);

  const product = cajas.find((p) => p.id === picked) ?? cajas[0];
  const packs = qty;
  const lineTotal = product ? product.price * packs : 0;
  const discounted = applyVolumeDiscount(lineTotal, packs, VOL_CFG);

  if (view === "finder") {
    return (
      <div className="px-4 py-6 pb-8">
        <h1 className="font-bebas text-2xl tracking-wide text-gold">
          Zona de cajas
        </h1>
        <p className="mt-2 text-[0.85rem] text-white/70">
          ¿Qué vas a guardar? Te sugerimos medida y pack — fotos y precios del
          catálogo real.
        </p>
        <p className="mt-4 text-sm font-medium">¿Qué vas a guardar?</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {USES.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setUse(u.id)}
              className={`rounded-xl border py-4 text-center transition ${
                use === u.id
                  ? "border-gold bg-gold/15"
                  : "border-white/15 bg-white/5"
              }`}
            >
              <span className="text-2xl">{u.emoji}</span>
              <p className="mt-1 text-[0.72rem] font-semibold">{u.label}</p>
            </button>
          ))}
        </div>
        <p className="mt-6 text-[0.75rem] text-white/55">
          Sugerencia para <strong className="text-gold">{use}</strong>: cajas
          feliz 15–20 cm del shop.
        </p>
        <ul className="mt-3 space-y-2">
          {cajas.slice(0, 3).map((p) => (
            <li
              key={p.id}
              className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-2"
            >
              {p.image_url && (
                <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={p.image_url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="56px"
                    unoptimized={isSupabaseStorageUrl(p.image_url)}
                  />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[0.78rem] font-medium">
                  {p.name}
                </span>
                <span className="text-xs text-gold">
                  {formatCLP(p.price)} / {p.unit}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <Link
          href="/experiencia-wow/zona-cajas?v=producto"
          className="mt-6 flex w-full justify-center rounded-full bg-gold py-3 text-sm font-bold text-black"
        >
          Ver mi pack
        </Link>
        <Link
          href="/experiencia-wow/mayorista"
          className="mt-3 block text-center text-[0.75rem] text-gold underline"
        >
          Portal mayorista →
        </Link>
      </div>
    );
  }

  function addPackToCart() {
    if (!product) return;
    const unitPrice = Math.round(discounted.total / packs);
    addItem({ ...product, price: unitPrice });
    setQty(product.id, packs);
    if (discounted.label) {
      setLineMetaForProduct(product.id, {
        volumeDiscountLabel: discounted.label,
      });
    }
    openCart();
  }

  return (
    <div className="px-4 py-6 pb-8">
      <h1 className="font-bebas text-xl text-gold">Tu pack de cajas</h1>
      {product && product.image_url && (
        <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gold/25">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover"
            sizes="390px"
            unoptimized={isSupabaseStorageUrl(product.image_url)}
          />
        </div>
      )}
      <p className="mt-3 font-semibold">{product?.name}</p>
      <p className="text-sm text-gold">
        {formatCLP(product?.price ?? 0)} / {product?.unit}
      </p>
      <p className="mt-2 text-[0.72rem] text-white/60">Catálogo · stock real</p>
      <label className="mt-4 block text-sm">
        Packs (× {product?.unit ?? "unidad"})
        <input
          type="range"
          min={1}
          max={10}
          value={qty}
          onChange={(e) => setQtyLocal(Number(e.target.value))}
          className="mt-2 w-full accent-gold"
        />
        <span className="text-gold">{packs} packs</span>
      </label>
      {discounted.label && (
        <p className="mt-1 text-[0.68rem] text-amber-400">{discounted.label}</p>
      )}
      <p className="mt-4 font-bebas text-2xl text-gold">
        {formatCLP(discounted.total)}
      </p>
      <button
        type="button"
        onClick={addPackToCart}
        className="mt-4 w-full rounded-full bg-gold py-3 font-bold text-black"
      >
        Agregar al carrito
      </button>
      <Link
        href="/experiencia-wow/mayorista"
        className="mt-4 block text-center text-[0.75rem] text-gold"
      >
        ¿Compras por mayor? Portal mayorista
      </Link>
    </div>
  );
}