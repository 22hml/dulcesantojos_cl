"use client";

import { useEffect, useState } from "react";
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
  const [mounted, setMounted] = useState(false);
  const previewUrl = `/api/ebooks/${ebookId}/preview#view=FitH&toolbar=0`;

  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vista previa PDF: ${title}`}
      className="fixed inset-0 z-[800] flex flex-col p-4 pt-[max(1rem,env(safe-area-inset-top,0px))] sm:p-6"
      style={{ background: "rgba(0,0,0,0.88)" }}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top,0px))] z-10 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-sm text-white"
      >
        Cerrar
      </button>

      <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col pt-10">
        <p className="mb-3 shrink-0 truncate pr-20 font-outfit text-sm font-medium text-white">
          Vista previa · {title}
        </p>
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-white/15 bg-neutral-900">
          <iframe
            src={previewUrl}
            title={`Vista previa del PDF ${title}`}
            className="block h-full min-h-[55vh] w-full min-w-0 flex-1 border-0 sm:min-h-[65vh]"
          />
        </div>
        <a
          href={`/api/ebooks/${ebookId}/preview`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 shrink-0 text-center text-[0.7rem] font-medium text-gold/80 underline-offset-2 hover:text-gold hover:underline"
        >
          Abrir vista previa en pestaña nueva
        </a>
        <p className="mt-2 shrink-0 text-center text-[0.65rem] text-white/50">
          Muestra solo las primeras páginas. El PDF completo se envía por correo
          tras el pago.
        </p>
      </div>
    </div>,
    document.body
  );
}