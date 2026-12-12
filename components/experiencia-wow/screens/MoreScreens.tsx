"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/types";
import { formatCLP } from "@/lib/experiencia-wow/catalog";
import { impresionProducts } from "@/lib/experiencia-wow/shop-data";

export function ImpresionScreen({
  products,
  view,
}: {
  products: Product[];
  view: "preview" | "carrito";
}) {
  const sheets = useMemo(() => impresionProducts(products), [products]);
  const [zoom, setZoom] = useState(1.1);
  const [sizeId, setSizeId] = useState(sheets[0]?.id ?? 0);
  const selected = sheets.find((s) => s.id === sizeId) ?? sheets[0];
  const demoUrl =
    "https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796138844071-ab0772ika3a.jpeg";

  if (view === "preview") {
    return (
      <div className="px-4 py-5 pb-8">
        <h1 className="font-bebas text-2xl text-gold">Impresión comestible</h1>
        <p className="mt-2 text-[0.82rem] text-white/70">
          Sube tu foto y recorta. Vista previa en torta (demo).
        </p>
        <input
          type="file"
          accept="image/*"
          className="mt-4 w-full text-[0.75rem]"
          id="imp-file"
        />
        <div className="relative mx-auto mt-4 aspect-square max-w-[300px] overflow-hidden rounded-2xl border border-gold/30">
          <Image src={demoUrl} alt="Mock" fill className="object-cover" unoptimized sizes="300px" />
          <span
            className="absolute left-1/2 top-[36%] block h-24 w-36 -translate-x-1/2 overflow-hidden rounded-lg border-2 border-white shadow-lg"
            style={{ transform: `translateX(-50%) scale(${zoom})` }}
          >
            <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pink-200 to-gold/60 text-[0.6rem] text-black">
              Tu foto
            </span>
          </span>
        </div>
        <label className="mt-4 block text-sm">
          Zoom
          <input
            type="range"
            min={0.8}
            max={1.4}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="mt-1 w-full accent-gold"
          />
        </label>
        <Link
          href="/experiencia-wow/impresion?v=carrito"
          className="mt-4 flex w-full justify-center rounded-full bg-gold py-3 font-bold text-black"
        >
          Elegir tamaño
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 pb-8">
      <h1 className="font-bebas text-xl text-gold">Tamaño de lámina</h1>
      <ul className="mt-4 space-y-2">
        {sheets.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setSizeId(s.id)}
              className={`flex w-full items-center justify-between rounded-xl border p-3 ${
                sizeId === s.id ? "border-gold bg-gold/10" : "border-white/15"
              }`}
            >
              <span className="text-left text-sm font-medium">{s.name}</span>
              <span className="text-gold">{formatCLP(s.price)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.65rem] text-white/50">Precios catálogo · unidad</p>
      <p className="mt-4 font-bebas text-2xl text-gold">
        {formatCLP(selected?.price ?? 0)}
      </p>
      <button
        type="button"
        className="mt-4 w-full rounded-full bg-gold py-3 font-bold text-black"
      >
        Agregar al carrito (demo)
      </button>
    </div>
  );
}

export function MayoristaScreen({ view }: { view: "landing" | "panel" }) {
  if (view === "landing") {
    return (
      <div className="px-4 py-6 pb-8">
        <h1 className="font-bebas text-2xl text-gold">Portal mayorista</h1>
        <p className="mt-2 text-[0.85rem] text-white/75">
          Cajas y insumos por volumen para reposteras y pastelerías.
        </p>
        <ul className="mt-6 space-y-2 text-[0.8rem]">
          <li className="rounded-lg border border-white/15 p-3">
            Precios por tramo · desde catálogo shop
          </li>
          <li className="rounded-lg border border-amber-500/30 p-3 text-amber-300">
            Descuentos por cantidad — EJEMPLO
          </li>
        </ul>
        <Link
          href="/experiencia-wow/mayorista?v=panel"
          className="mt-6 flex w-full justify-center rounded-full bg-gold py-3 font-bold text-black"
        >
          Ingresar (demo)
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 pb-8">
      <p className="text-[0.65rem] uppercase text-gold">Pastelería La Flor · RUT demo</p>
      <h1 className="font-bebas text-xl">Tu lista mayorista</h1>
      <div className="mt-4 rounded-xl border border-gold/25 bg-white/5 p-3">
        <p className="text-sm font-medium">Caja feliz 15x15x12</p>
        <p className="text-xs text-white/55">Catálogo {formatCLP(6760)} → tramo 10+</p>
        <p className="font-bebas text-lg text-gold">
          {formatCLP(6084)}{" "}
          <span className="font-outfit text-[0.65rem] text-amber-400">
            EJEMPLO −10%
          </span>
        </p>
      </div>
      <button
        type="button"
        className="mt-4 w-full rounded-xl border border-gold py-3 text-sm font-semibold text-gold"
      >
        Repetir último pedido (EJEMPLO)
      </button>
      <button
        type="button"
        className="mt-2 w-full rounded-full bg-gold py-3 font-bold text-black"
      >
        Cotizar despacho RM (demo)
      </button>
    </div>
  );
}

export function TalleresScreen({
  view,
}: {
  view: "calendario" | "reserva";
}) {
  const dates = [
    { d: "18 Ene", spots: 4, title: "Buttercream básico" },
    { d: "25 Ene", spots: 1, title: "Flores de azúcar" },
    { d: "8 Feb", spots: 8, title: "Torta número" },
  ];

  if (view === "calendario") {
    return (
      <div className="px-4 py-5 pb-8">
        <h1 className="font-bebas text-2xl text-gold">Talleres</h1>
        <p className="mt-2 text-[0.82rem] text-white/70">
          Elige fecha · cupos en tiempo real (EJEMPLO).
        </p>
        <ul className="mt-4 space-y-3">
          {dates.map((x) => (
            <li
              key={x.d}
              className="flex items-center justify-between rounded-xl border border-white/15 p-3"
            >
              <span>
                <span className="block font-semibold">{x.title}</span>
                <span className="text-sm text-gold">{x.d}</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${
                  x.spots <= 2
                    ? "bg-red-500/20 text-red-300"
                    : "bg-green-500/20 text-green-300"
                }`}
              >
                {x.spots} cupos
              </span>
            </li>
          ))}
        </ul>
        <Link
          href="/experiencia-wow/talleres?v=reserva"
          className="mt-6 flex w-full justify-center rounded-full bg-gold py-3 font-bold text-black"
        >
          Reservar cupo
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 pb-8">
      <h1 className="font-bebas text-xl text-gold">Buttercream básico</h1>
      <p className="text-sm text-white/60">18 enero · 10:00 · Santiago</p>
      <p className="mt-3 text-[0.8rem]">
        Incluye materiales y coffee break. Recordatorio por correo{" "}
        <span className="text-amber-400">(EJEMPLO)</span> 24 h antes.
      </p>
      <p className="mt-4 font-bebas text-2xl text-gold">
        {formatCLP(45000)}{" "}
        <span className="text-xs text-amber-400">EJEMPLO</span>
      </p>
      <button
        type="button"
        className="mt-4 w-full rounded-full bg-[#009ee3] py-3 font-bold text-white"
      >
        Pagar cupo · Mercado Pago (demo)
      </button>
    </div>
  );
}

export function CuentaScreen() {
  return (
    <div className="space-y-4 px-4 py-5 pb-8">
      <h1 className="font-bebas text-2xl text-gold">Mi cuenta</h1>
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-[0.78rem]">
        🛒 Dejaste una caja en el carrito —{" "}
        <span className="text-amber-300">EJEMPLO recordatorio</span>
      </div>
      <div className="rounded-xl border border-pink-500/30 bg-pink-950/30 p-3">
        <p className="text-[0.65rem] uppercase text-gold">Próximo cumple</p>
        <p className="mt-1 font-semibold">¿Repetimos la torta de Martina?</p>
        <p className="text-[0.72rem] text-white/60">
          14 marzo · EJEMPLO basado en historial
        </p>
        <button type="button" className="mt-2 text-sm text-gold underline">
          Armar de nuevo
        </button>
      </div>
      <div className="rounded-xl border border-white/15 p-3">
        <p className="text-sm font-medium">Puntos fidelidad</p>
        <p className="font-bebas text-2xl text-gold">
          320 <span className="text-xs text-amber-400">EJEMPLO</span>
        </p>
      </div>
      <div className="rounded-xl border border-white/15 p-3">
        <p className="mb-2 text-sm font-medium">Pedidos recientes</p>
        <ul className="space-y-2 text-[0.78rem] text-white/75">
          <li>Torta Navidad · pagado · catálogo ref.</li>
          <li>Pack cajas feliz · despachado</li>
        </ul>
        <p className="mt-2 text-[0.62rem] text-amber-400/80">
          EJEMPLO · líneas demo si no hay sesión
        </p>
      </div>
    </div>
  );
}

export function AsistenteScreen() {
  return (
    <div className="flex min-h-[70dvh] flex-col px-3 py-4 pb-6">
      <div className="flex-1 space-y-3 overflow-auto rounded-2xl border border-white/10 bg-white/5 p-3">
        <Bubble who="bot">
          Hola, soy el asistente Dulces Antojos (demo). ¿Precio, stock o plazo?
        </Bubble>
        <Bubble who="user">¿Tienen caja para torta 20 cm?</Bubble>
        <Bubble who="bot">
          Sí: Caja feliz 19.5×19.5 desde {formatCLP(8216)} por 5 u. (catálogo).
        </Bubble>
        <div className="flex flex-wrap gap-2">
          {["Precio torta", "Plazo 3 días", "Hacer pedido"].map((c) => (
            <button
              key={c}
              type="button"
              className="rounded-full border border-gold/40 px-3 py-1.5 text-[0.68rem] text-gold"
            >
              {c}
            </button>
          ))}
        </div>
        <p className="text-[0.6rem] text-amber-400">
          EJEMPLO · sin WhatsApp Business API
        </p>
      </div>
      <Link
        href="/experiencia-wow/arma-tu-torta"
        className="mt-3 flex justify-center rounded-full bg-gold py-3 text-sm font-bold text-black"
      >
        Hacer pedido
      </Link>
    </div>
  );
}

function Bubble({
  who,
  children,
}: {
  who: "bot" | "user";
  children: React.ReactNode;
}) {
  return (
    <p
      className={`max-w-[90%] rounded-2xl px-3 py-2 text-[0.8rem] ${
        who === "bot"
          ? "bg-black/60 text-white/90"
          : "ml-auto bg-gold/20 text-gold"
      }`}
    >
      {children}
    </p>
  );
}
