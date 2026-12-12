"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ExperienciaCatalog, WowConcept } from "@/lib/experiencia-wow/types";
import { formatCLP } from "@/lib/experiencia-wow/catalog";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import MobileStickyBar from "./MobileStickyBar";
import { useReducedMotion } from "./useReducedMotion";
import ChristmasMusicToggle from "@/components/navidad/ChristmasMusicToggle";

const REVIEWS = [
  { name: "Camila R.", text: "Llegó impecable y riquísima.", stars: 5 },
  { name: "Felipe M.", text: "La mejor torta de cumpleaños.", stars: 5 },
  { name: "Valentina S.", text: "Súper prolijos con el despacho.", stars: 5 },
];

type Props = {
  concepto: WowConcept;
  catalog: ExperienciaCatalog;
  showNavidadFestive: boolean;
};

export default function ExperienceHome({
  concepto,
  catalog,
  showNavidadFestive,
}: Props) {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const armaHref = `/experiencia-wow/${concepto}/arma-tu-torta`;
  const cta =
    concepto === "a" ? "Arma tu torta" : "Pide tu torta";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (concepto === "a") {
    return (
      <div className="min-h-dvh bg-black pb-24 text-white">
        <header
          className={`fixed inset-x-0 top-0 z-40 transition ${scrolled ? "bg-black/80 backdrop-blur-md" : "bg-transparent"}`}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <Link href="/" className="font-script text-xl text-gold">
              Dulces Antojos
            </Link>
            <span className="text-[0.65rem] uppercase tracking-widest text-white/50">
              Cinemático
            </span>
          </div>
        </header>

        <section className="relative min-h-[92dvh] overflow-hidden">
          <AnimBox className="hero-kenburns absolute inset-0" dataOff={reduced}>
            <Image
              src={catalog.heroImage}
              alt="Torta artesanal Dulces Antojos"
              fill
              priority
              className="object-cover"
              sizes="100vw"
              unoptimized={isSupabaseStorageUrl(catalog.heroImage)}
            />
          </AnimBox>
          <AnimBox className="vignette absolute inset-0" dataOff={reduced} />
          {showNavidadFestive && (
            <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center opacity-90">
              <div className="flex gap-3 text-lg" aria-hidden>
                <span className="wow-light" style={{ animationDelay: "0s" }}>●</span>
                <span className="wow-light wow-light--green" style={{ animationDelay: "0.4s" }}>●</span>
                <span className="wow-light" style={{ animationDelay: "0.8s" }}>●</span>
              </div>
            </div>
          )}
          <AnimBox
            className="wow-fade relative z-10 flex min-h-[92dvh] flex-col justify-end px-5 pb-10 pt-28"
            dataOff={reduced}
          >
            <p className="mb-2 text-[0.68rem] font-medium uppercase tracking-[0.25em] text-gold/90">
              Pastelería · Santiago
            </p>
            <h1 className="font-bebas text-[clamp(2.4rem,10vw,3.4rem)] leading-[0.92] tracking-wide">
              Tu momento
              <br />
              <span className="font-script text-gold">merece magia</span>
            </h1>
            <p className="mt-3 max-w-sm text-[0.88rem] leading-relaxed text-white/75">
              No un catálogo infinito: una experiencia guiada para encargar la
              torta de tu celebración.
            </p>
            <Link
              href={armaHref}
              className="mt-6 inline-flex w-full max-w-xs items-center justify-center rounded-full bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-black transition active:scale-[0.98]"
            >
              {cta}
            </Link>
            <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-[0.68rem] text-white/55">
              <li>+8000 pedidos</li>
              <li>·</li>
              <li>Desde 2015</li>
              <li>·</li>
              <li>★ 4,9 reseñas</li>
            </ul>
          </AnimBox>
        </section>

        <section className="px-4 py-8">
          <h2 className="font-bebas text-2xl tracking-wide">Entradas rápidas</h2>
          <ButtonLinks />
        </section>

        <ReviewsBlock variant="a" />

        {showNavidadFestive && (
          <NavidadTeaser catalog={catalog} variant="a" />
        )}

        <MobileStickyBar
          concepto="a"
          primaryHref={armaHref}
          primaryLabel={cta}
        />
        {showNavidadFestive && <ChristmasMusicToggle />}
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0f0d0b] pb-24 text-theme">
      <header className="border-b border-gold/15 bg-[#0f0d0b]/95 px-4 py-4">
        <p className="text-[0.62rem] uppercase tracking-[0.2em] text-gold">
          Concepto editorial
        </p>
        <h1 className="mt-1 font-script text-3xl text-gold">Dulces Antojos</h1>
      </header>

      <section className="relative">
        <AnimBox className="hero-kenburns absolute inset-0 opacity-60" dataOff={reduced}>
          <Image
            src={catalog.heroImage}
            alt="Torta artesanal"
            fill
            priority
            className="object-cover"
            sizes="100vw"
            unoptimized={isSupabaseStorageUrl(catalog.heroImage)}
          />
        </AnimBox>
        <div className="editorial-grain relative min-h-[88dvh] bg-gradient-to-b from-[#0f0d0b]/30 via-[#0f0d0b]/85 to-[#0f0d0b] px-5 pb-10 pt-6">
          <div className="rounded-2xl border border-gold/20 bg-theme-card/80 p-5 backdrop-blur-sm">
            <p className="text-[0.7rem] uppercase tracking-[0.18em] text-gold">
              +8000 pedidos · desde 2015
            </p>
            <h2 className="mt-2 font-bebas text-[2.1rem] leading-none tracking-wide">
              La torta de tu fiesta,{" "}
              <span className="font-script text-gold">sin estrés</span>
            </h2>
            <p className="mt-3 text-[0.86rem] leading-relaxed text-gray">
              Te guiamos paso a paso — tamaño, sabor, decoración y fecha — con
              la calidez del taller Dulces Antojos.
            </p>
            <Link
              href={armaHref}
              className="mt-5 flex w-full items-center justify-center rounded-xl border border-gold bg-gold/10 py-3.5 text-sm font-semibold text-gold transition active:bg-gold active:text-black"
            >
              {cta}
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2">
            <QuickChip href="/cajas-para-tortas" label="Shop" />
            <QuickChip href="/talleres" label="Talleres" />
            <QuickChip href="/impresion-comestible" label="Impresión" />
          </div>
        </div>
      </section>

      <ReviewsBlock variant="b" />
      {showNavidadFestive && <NavidadTeaser catalog={catalog} variant="b" />}
      <MobileStickyBar concepto="b" primaryHref={armaHref} primaryLabel={cta} />
      {showNavidadFestive && <ChristmasMusicToggle />}
    </div>
  );
}

function AnimBox({
  children,
  className,
  dataOff,
}: React.PropsWithChildren<{ className?: string; dataOff?: boolean }>) {
  return (
    <div className={className} data-off={dataOff ? "true" : undefined}>
      {children}
    </div>
  );
}

function ButtonLinks() {
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      <QuickChip href="/cajas-para-tortas" label="Shop" dark />
      <QuickChip href="/talleres" label="Talleres" dark />
      <QuickChip href="/impresion-comestible" label="Impresión" dark />
    </div>
  );
}

function QuickChip({
  href,
  label,
  dark,
}: {
  href: string;
  label: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-xl border px-2 py-3 text-center text-[0.72rem] font-semibold transition active:scale-[0.98] ${
        dark
          ? "border-white/15 bg-white/5 text-white hover:border-gold/40"
          : "border-gold/25 bg-theme-card text-theme hover:border-gold"
      }`}
    >
      {label}
    </Link>
  );
}

function ReviewsBlock({ variant }: { variant: "a" | "b" }) {
  return (
    <section
      className={`px-4 py-8 ${variant === "a" ? "bg-[#0a0a0a]" : "border-t border-gold/10"}`}
    >
      <h2 className="font-bebas text-xl tracking-wide text-gold">
        Lo que dicen
      </h2>
      <ul className="mt-4 space-y-3">
        {REVIEWS.map((r) => (
          <li
            key={r.name}
            className="rounded-xl border border-gold/15 bg-theme-card/60 p-3"
          >
            <p className="text-gold text-xs" aria-label={`${r.stars} estrellas`}>
              {"★".repeat(r.stars)}
            </p>
            <p className="mt-1 text-[0.82rem] text-theme">{r.text}</p>
            <p className="mt-1 text-[0.68rem] text-gray">{r.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NavidadTeaser({
  catalog,
  variant,
}: {
  catalog: ExperienciaCatalog;
  variant: "a" | "b";
}) {
  const item = catalog.decorStyles[0];
  return (
    <section
      className={`mx-4 mb-6 overflow-hidden rounded-2xl border ${
        variant === "a" ? "border-red-500/30" : "border-gold/25"
      } bg-gradient-to-r from-red-950/40 via-theme-card to-green-950/30 p-4`}
    >
      <p className="text-[0.65rem] uppercase tracking-widest text-gold">
        Temporada navidad
      </p>
      <p className="mt-1 font-bebas text-lg">Sabores de fiesta</p>
      {item?.imageUrl && (
        <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-lg">
          <Image
            src={item.imageUrl}
            alt={item.label}
            fill
            className="object-cover"
            sizes="390px"
            unoptimized={isSupabaseStorageUrl(item.imageUrl)}
          />
        </div>
      )}
      <p className="mt-2 text-[0.75rem] text-gray">
        {item.label} —{" "}
        {item.origin === "catalogo"
          ? formatCLP(item.priceDelta)
          : "ver catálogo"}
      </p>
    </section>
  );
}