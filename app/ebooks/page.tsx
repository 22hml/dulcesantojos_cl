import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import EbookCard from "@/components/ebooks/EbookCard";
import { getPublishedEbooks } from "@/lib/ebook-data";
import { SITE_URL } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "E-books",
  description:
    "E-books de pastelería y decoración de Dulces Antojos, Santiago. Compra con Mercado Pago y recibe tu PDF por correo.",
  alternates: { canonical: `${SITE_URL}/ebooks` },
};

export const revalidate = 60;

export default async function EbooksPage() {
  const { ebooks, demoMode } = await getPublishedEbooks();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-theme-base pb-16 pt-[7.5rem] sm:pt-24">
        <header className="px-[4%] pb-10 pt-4 text-center sm:pb-14">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-gold">
            Dulces Antojos · Digital
          </p>
          <h1 className="mt-2 font-bebas text-[clamp(2.2rem,6vw,3.5rem)] tracking-wide text-theme">
            E-books
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-theme-muted">
            Guías en PDF con recetas y técnicas probadas en nuestra pastelería.
            Pago con Mercado Pago en pesos chilenos; entrega automática a tu
            correo.
          </p>
        </header>

        {ebooks.length === 0 ? (
          <EbooksEmptyState />
        ) : (
          <>
            {demoMode && (
              <p className="mb-4 text-center text-xs text-theme-muted">
                Vista de demostración local (solo capturas).
              </p>
            )}
            <div className="mx-auto grid max-w-6xl gap-8 px-[4%] sm:grid-cols-2 lg:max-w-4xl lg:grid-cols-1">
              {ebooks.map((ebook) => (
                <EbookCard key={ebook.id} ebook={ebook} />
              ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function EbooksEmptyState() {
  return (
    <div className="mx-auto max-w-md px-[4%] py-8 text-center">
      <p className="text-4xl opacity-40">📖</p>
      <p className="mt-4 font-bebas text-2xl text-theme">Próximamente</p>
      <p className="mt-2 text-sm text-theme-muted">
        Estamos preparando nuevos e-books. Vuelve pronto o escríbenos por
        Instagram si buscas algo en particular.
      </p>
    </div>
  );
}