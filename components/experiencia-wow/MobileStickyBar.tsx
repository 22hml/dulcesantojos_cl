"use client";

import Link from "next/link";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { buildConsultWhatsAppUrl } from "@/lib/whatsapp";

type Props = {
  primaryHref: string;
  primaryLabel: string;
};

export default function MobileStickyBar({ primaryHref, primaryLabel }: Props) {
  const wa = buildConsultWhatsAppUrl();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md"
      aria-label="Acciones rápidas"
    >
      <div className="mx-auto flex max-w-lg items-stretch gap-1.5">
        <Link
          href="/experiencia-wow/zona-cajas"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.58rem] font-medium uppercase tracking-wide text-white/55"
        >
          <span aria-hidden>📦</span>
          Cajas
        </Link>
        <Link
          href="/experiencia-wow/talleres"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.58rem] font-medium uppercase tracking-wide text-white/55"
        >
          <span aria-hidden>🎓</span>
          Talleres
        </Link>
        <Link
          href="/experiencia-wow/impresion"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.58rem] font-medium uppercase tracking-wide text-white/55"
        >
          <span aria-hidden>🖼</span>
          Impresión
        </Link>
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full bg-wa text-white shadow-md"
            aria-label="WhatsApp"
          >
            <WhatsAppIcon size={22} />
          </a>
        ) : null}
        <Link
          href={primaryHref}
          className="flex min-w-0 flex-[1.2] items-center justify-center rounded-full bg-gold px-2 py-2.5 text-center text-[0.65rem] font-bold uppercase leading-tight tracking-wide text-black"
        >
          {primaryLabel}
        </Link>
      </div>
    </nav>
  );
}