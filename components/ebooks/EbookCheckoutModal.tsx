"use client";

import { useState } from "react";
import { formatCLP } from "@/lib/format";
import type { PublicEbook } from "@/types/ebook";

const inputCls =
  "w-full rounded border border-theme bg-theme-input px-3 py-2.5 text-sm text-theme placeholder:text-theme-muted focus:border-gold focus:outline-none";

type Props = {
  ebook: PublicEbook;
  priceClp: number;
  onClose: () => void;
};

export default function EbookCheckoutModal({ ebook, priceClp, onClose }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailConfirm, setEmailConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/ebooks/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ebookId: ebook.id,
          customerName: name,
          customerEmail: email,
          customerEmailConfirm: emailConfirm,
          customerPhone: phone || undefined,
          clientOrigin: window.location.origin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo iniciar el pago");
      }
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      throw new Error("URL de pago no disponible");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de pago");
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[800] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ebook-checkout-title"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-xl border border-gold/30 bg-theme-elevated p-5 shadow-2xl sm:rounded-xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-gold">
              Checkout digital
            </p>
            <h2
              id="ebook-checkout-title"
              className="font-bebas text-2xl tracking-wide text-theme"
            >
              {ebook.title}
            </h2>
            <p className="mt-1 text-sm text-gold">{formatCLP(priceClp)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-theme-muted hover:text-theme"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <p className="mb-4 rounded border border-gold/20 bg-gold/5 px-3 py-2 text-xs leading-relaxed text-theme-muted">
          Enviaremos el <strong className="text-theme">PDF a tu correo</strong>{" "}
          en cuanto Mercado Pago confirme el pago. Revisa también Spam o
          Promociones.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-theme-muted">
              Nombre *
            </label>
            <input
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-theme-muted">
              Correo electrónico *
            </label>
            <input
              type="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-theme-muted">
              Confirmar correo *
            </label>
            <input
              type="email"
              className={inputCls}
              value={emailConfirm}
              onChange={(e) => setEmailConfirm(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-theme-muted">
              Teléfono (opcional)
            </label>
            <input
              type="tel"
              className={inputCls}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
          </div>
          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-gold py-3 font-outfit text-sm font-bold uppercase tracking-wide text-black disabled:opacity-60"
          >
            {loading ? "Redirigiendo a Mercado Pago…" : "Pagar con Mercado Pago"}
          </button>
        </form>
      </div>
    </div>
  );
}