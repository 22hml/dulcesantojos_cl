import Link from "next/link";
import { getPublishedEbooks } from "@/lib/ebook-data";

export default async function EbooksHomeTeaser() {
  const { ebooks } = await getPublishedEbooks();
  if (ebooks.length === 0) return null;

  const featured = ebooks[0];

  return (
    <section className="border-y border-gold/15 bg-gradient-to-r from-theme-card via-theme-elevated to-theme-card px-[4%] py-10 sm:py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-gold">
            Nuevo · Digital
          </p>
          <h2 className="mt-1 font-bebas text-3xl tracking-wide text-theme sm:text-4xl">
            E-books de pastelería
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-theme-muted">
            Aprende con las recetas y técnicas de Dulces Antojos. Compra segura
            con Mercado Pago y recibe tu PDF al instante en tu correo.
            {featured ? (
              <>
                {" "}
                Destacado: <strong className="text-theme">{featured.title}</strong>.
              </>
            ) : null}
          </p>
        </div>
        <Link
          href="/ebooks"
          className="shrink-0 rounded bg-gold px-6 py-3 font-outfit text-sm font-bold uppercase tracking-wide text-black transition hover:bg-gold-light"
        >
          Ver e-books →
        </Link>
      </div>
    </section>
  );
}