import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import CartLayer from "@/components/CartLayer";
import SiteFooter from "@/components/SiteFooter";
import EbooksCatalog from "@/components/ebooks/EbooksCatalog";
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
        <EbooksCatalog ebooks={ebooks} demoMode={demoMode} />
      </main>
      <SiteFooter />
      <CartLayer />
    </>
  );
}