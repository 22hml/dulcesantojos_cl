"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

type Props = {
  ebookId: number;
  title: string;
  onClose: () => void;
};

export default function EbookPdfPreviewModal({
  ebookId,
  title,
  onClose,
}: Props) {
  const previewUrl = `/api/ebooks/${ebookId}/preview`;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vista previa PDF: ${title}`}
      className="fixed inset-0 z-[800] flex flex-col bg-black/90 p-3 sm:p-6"
    >
      <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
        <p className="truncate font-outfit text-sm font-medium text-white">
          Vista previa · {title}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded border border-white/25 px-3 py-1 text-sm text-white"
        >
          Cerrar
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-white/15 bg-neutral-900">
        <object
          data={previewUrl}
          type="application/pdf"
          className="h-full w-full min-h-[60vh]"
          aria-label={`Vista previa del PDF ${title}`}
        >
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-white/80">
            <p>
              Tu navegador no muestra el PDF embebido. Abre la vista previa en
              una pestaña nueva.
            </p>
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-gold px-4 py-2 font-semibold text-black"
            >
              Abrir vista previa
            </a>
          </div>
        </object>
      </div>
      <p className="mt-2 shrink-0 text-center text-[0.65rem] text-white/50">
        Muestra solo las primeras páginas. El PDF completo se envía por correo
        tras el pago.
      </p>
    </div>,
    document.body
  );
}