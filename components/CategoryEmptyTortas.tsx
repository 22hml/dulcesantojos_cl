import Link from "next/link";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const TORTAS_PREFILL =
  "Hola Dulces Antojos, quiero cotizar una torta a pedido para…";

export default function CategoryEmptyTortas() {
  const waHref = buildWhatsAppUrl(TORTAS_PREFILL);

  return (
    <div className="rounded border border-border bg-theme-card px-5 py-10 text-center sm:px-10 sm:py-14">
      <p className="font-bebas text-2xl tracking-wide text-theme sm:text-3xl">
        Tortas hechas a{" "}
        <span className="font-script text-gold">pedido</span>
      </p>
      <p className="mx-auto mt-4 max-w-lg text-[0.9rem] leading-relaxed text-gray">
        Ahora mismo no hay tortas listadas en la web: muchas las preparamos según
        fecha, porciones y decoración. Cuéntanos tu celebración y te cotizamos
        con anticipación, con despacho en Santiago o retiro en tienda.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded bg-wa px-6 py-3 font-outfit text-[0.8rem] font-bold uppercase tracking-wide text-white transition hover:brightness-110"
          >
            Cotizar por WhatsApp
          </a>
        ) : null}
        <Link
          href="/#catalogo"
          className="inline-flex items-center justify-center rounded border border-gold/40 px-6 py-3 font-outfit text-[0.8rem] font-semibold uppercase tracking-wide text-gold transition hover:border-gold"
        >
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}