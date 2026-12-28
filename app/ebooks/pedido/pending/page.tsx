import Link from "next/link";

export default function EbookPedidoPendingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-theme-base px-4 text-center">
      <p className="text-5xl">⏳</p>
      <h1 className="mt-4 font-bebas text-4xl tracking-wide text-theme">
        Pago en proceso
      </h1>
      <p className="mt-3 max-w-md text-sm text-theme-muted">
        Mercado Pago está procesando tu pago. Cuando se apruebe, enviaremos el
        PDF automáticamente a tu correo.
      </p>
      <Link
        href="/ebooks"
        className="mt-8 rounded border border-gold px-6 py-3 text-sm font-semibold text-gold"
      >
        Volver a e-books
      </Link>
    </div>
  );
}