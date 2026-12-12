"use client";

import Link from "next/link";

type Props = {
  concepto: "a" | "b";
  primaryHref: string;
  primaryLabel: string;
};

export default function MobileStickyBar({
  concepto,
  primaryHref,
  primaryLabel,
}: Props) {
  const barClass =
    concepto === "a"
      ? "border-t border-white/10 bg-black/85 backdrop-blur-md"
      : "border-t border-gold/25 bg-[#12100e]/92 backdrop-blur-md";

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-50 ${barClass} px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2`}
      aria-label="Acciones rápidas"
    >
      <div className="mx-auto flex max-w-lg items-center gap-2">
        <Link
          href="/cajas-para-tortas"
          className="flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[0.62rem] font-medium uppercase tracking-wide text-theme-muted transition hover:text-gold"
        >
          <span aria-hidden>📦</span>
          Shop
        </Link>
        <Link
          href="/talleres"
          className="flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[0.62rem] font-medium uppercase tracking-wide text-theme-muted transition hover:text-gold"
        >
          <span aria-hidden>🎓</span>
          Talleres
        </Link>
        <Link
          href="/impresion-comestible"
          className="flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[0.62rem] font-medium uppercase tracking-wide text-theme-muted transition hover:text-gold"
        >
          <span aria-hidden>🖼</span>
          Impresión
        </Link>
        <Link
          href={primaryHref}
          className="flex-[1.35] rounded-full bg-gold px-3 py-2.5 text-center text-[0.72rem] font-bold uppercase tracking-wide text-black shadow-[0_0_24px_rgba(232,168,32,0.35)] transition active:scale-[0.98]"
        >
          {primaryLabel}
        </Link>
      </div>
    </nav>
  );
}