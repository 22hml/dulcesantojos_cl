"use client";

import Image from "next/image";
import Link from "next/link";
import type { ExperienciaCatalog } from "@/lib/experiencia-wow/types";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import MobileStickyBar from "./MobileStickyBar";
import { useReducedMotion } from "./useReducedMotion";
import ChristmasMusicToggle from "@/components/navidad/ChristmasMusicToggle";

const REVIEWS = [
  { name: "Camila R.", text: "Llegó impecable y riquísima.", stars: 5 },
  { name: "Felipe M.", text: "La mejor torta de cumpleaños.", stars: 5 },
];

type Props = {
  catalog: ExperienciaCatalog;
  showNavidadFestive: boolean;
  showAssistant?: boolean;
};

export default function UnifiedExperienceHome({
  catalog,
  showNavidadFestive,
  showAssistant,
}: Props) {
  const reduced = useReducedMotion();
  const armaHref = "/experiencia-wow/arma-tu-torta";

  return (
    <div className="pb-24">
      <section className="relative min-h-[88dvh] overflow-hidden">
        <div
          className="hero-kenburns absolute inset-0"
          data-off={reduced ? "true" : undefined}
        >
          <Image
            src={catalog.heroImage}
            alt="Torta artesanal"
            fill
            priority
            className="object-cover"
            sizes="100vw"
            unoptimized={isSupabaseStorageUrl(catalog.heroImage)}
          />
        </div>
        <div className="vignette absolute inset-0" />
        {showNavidadFestive && (
          <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-2 text-base opacity-90">
            <span className="wow-light">●</span>
            <span className="wow-light wow-light--green">●</span>
            <span className="wow-light">●</span>
          </div>
        )}
        <div className="relative z-10 flex min-h-[88dvh] flex-col justify-end px-4 pb-8 pt-6">
          <div className="rounded-2xl border border-gold/25 bg-black/55 p-5 backdrop-blur-sm editorial-grain">
            <p className="text-[0.68rem] uppercase tracking-[0.2em] text-gold">
              Pastelería · Santiago · +8000 pedidos
            </p>
            <h1 className="mt-2 font-bebas text-[clamp(2.2rem,9vw,3rem)] leading-[0.95] tracking-wide">
              Tu momento
              <br />
              <span className="font-script text-gold">merece magia</span>
            </h1>
            <p className="mt-2 text-[0.85rem] leading-relaxed text-white/80">
              Experiencia guiada para tu torta — sin catálogo infinito. Desde
              2015 · ★ 4,9 reseñas
            </p>
            <Link
              href={armaHref}
              className="mt-4 flex w-full items-center justify-center rounded-full bg-gold py-3.5 text-sm font-bold uppercase tracking-wide text-black"
            >
              Arma tu torta
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Quick href="/experiencia-wow/zona-cajas" label="Zona cajas" />
            <Quick href="/experiencia-wow/talleres" label="Talleres" />
            <Quick href="/experiencia-wow/impresion" label="Impresión" />
          </div>
        </div>
      </section>

      <section className="px-4 py-6">
        <h2 className="font-bebas text-lg text-gold">Voces reales</h2>
        <ul className="mt-3 space-y-2">
          {REVIEWS.map((r) => (
            <li
              key={r.name}
              className="rounded-xl border border-white/10 bg-white/5 p-3 text-[0.8rem]"
            >
              <span className="text-gold text-xs">{"★".repeat(r.stars)}</span>
              <p className="mt-1">{r.text}</p>
              <p className="text-[0.65rem] text-white/50">{r.name}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[0.6rem] text-amber-400/80">
          EJEMPLO · textos demo de reseñas
        </p>
      </section>

      {showAssistant && (
        <Link
          href="/experiencia-wow/asistente"
          className="fixed bottom-[4.75rem] right-3 z-40 flex items-center gap-2 rounded-full border border-gold/40 bg-black/90 px-3 py-2 text-[0.7rem] font-semibold text-gold shadow-lg"
        >
          💬 Asistente
        </Link>
      )}

      <MobileStickyBar primaryHref={armaHref} primaryLabel="Arma torta" />
      {showNavidadFestive && (
        <ChristmasMusicToggle />
      )}
    </div>
  );
}

function Quick({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-white/15 bg-black/40 py-2.5 text-center text-[0.68rem] font-semibold text-white/90"
    >
      {label}
    </Link>
  );
}