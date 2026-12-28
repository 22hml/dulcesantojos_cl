import Link from "next/link";
import EbookPaymentVerifier from "@/components/ebooks/EbookPaymentVerifier";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: {
    external_reference?: string;
    payment_id?: string;
    status?: string;
  };
};

export default function EbookPedidoSuccessPage({ searchParams }: Props) {
  const ref = searchParams.external_reference || "";
  const orderId = ref.startsWith("ebook_")
    ? ref.replace(/^ebook_/, "")
    : ref;
  const paymentId = searchParams.payment_id;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-theme-base px-4 py-16 text-center">
      <p className="text-5xl">✅</p>
      <h1 className="mt-4 font-bebas text-4xl tracking-wide text-theme">
        ¡Pago recibido!
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-theme-muted">
        Tu e-book está en camino a tu correo electrónico. Incluye el PDF
        adjunto y un enlace de descarga de respaldo válido por 7 días.
      </p>
      <p className="mt-3 max-w-md text-sm text-gold">
        Revisa también <strong>Spam</strong> o <strong>Promociones</strong> si
        no lo ves en unos minutos.
      </p>
      <EbookPaymentVerifier paymentId={paymentId} orderId={orderId} />
      {orderId && (
        <p className="mt-4 text-xs text-theme-muted">Pedido e-book #{orderId}</p>
      )}
      <Link
        href="/ebooks"
        className="mt-8 rounded bg-gold px-6 py-3 font-outfit text-sm font-bold uppercase tracking-wide text-black"
      >
        Volver a e-books
      </Link>
    </div>
  );
}