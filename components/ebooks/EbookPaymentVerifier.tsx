"use client";

import { useEffect, useState } from "react";

type Props = {
  paymentId: string | undefined;
  orderId: string | undefined;
};

export default function EbookPaymentVerifier({ paymentId, orderId }: Props) {
  const [status, setStatus] = useState<"idle" | "checking" | "done" | "error">(
    "idle"
  );

  useEffect(() => {
    if (!paymentId) return;
    let cancelled = false;
    setStatus("checking");
    fetch("/api/ebooks/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, orderId }),
    })
      .then((r) => r.json())
      .then(() => {
        if (!cancelled) setStatus("done");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [paymentId, orderId]);

  if (!paymentId || status === "idle" || status === "done") return null;
  if (status === "checking") {
    return (
      <p className="mt-2 text-xs text-theme-muted">Confirmando tu pago…</p>
    );
  }
  return (
    <p className="mt-2 text-xs text-theme-muted">
      Si el PDF tarda unos minutos, revisa tu correo y la carpeta de spam.
    </p>
  );
}