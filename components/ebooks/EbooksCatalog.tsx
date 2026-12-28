"use client";

import EbookCard from "@/components/ebooks/EbookCard";
import type { PublicEbook } from "@/types/ebook";

type Props = {
  ebooks: PublicEbook[];
  demoMode?: boolean;
};

export default function EbooksCatalog({ ebooks, demoMode = false }: Props) {
  return (
    <section
      id="catalogo-ebooks"
      className="bg-theme-base px-[4%] py-12 sm:px-[5%] sm:py-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold">
            Dulces Antojos Digital
          </p>
          <h1 className="font-bebas text-[clamp(2rem,4vw,3.2rem)] leading-none tracking-wide text-theme">
            E-BOOKS{" "}
            <em className="font-script text-[0.85em] not-italic text-gold">
              & Guías PDF
            </em>
          </h1>
        </div>
      </div>

      {demoMode && (
        <p className="mb-6 rounded border border-gold/20 bg-card px-4 py-2 text-center text-sm text-gold">
          Modo ejemplo: publica tus e-books desde{" "}
          <span className="font-semibold">/admin</span> para reemplazar estos
          ejemplos
        </p>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-px border border-border bg-border">
        {ebooks.map((ebook) => (
          <EbookCard key={ebook.id} ebook={ebook} />
        ))}
      </div>
    </section>
  );
}