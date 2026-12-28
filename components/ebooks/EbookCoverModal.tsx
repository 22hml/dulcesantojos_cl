"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";

type Props = {
  title: string;
  coverUrl: string;
  onClose: () => void;
};

export default function EbookCoverModal({ title, coverUrl, onClose }: Props) {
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
      aria-label={`Portada: ${title}`}
      className="fixed inset-0 z-[800] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.88)" }}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-sm text-white"
      >
        Cerrar
      </button>
      <div
        className="relative max-h-[85vh] w-full max-w-md overflow-hidden rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={coverUrl}
          alt={title}
          width={800}
          height={1000}
          className="h-auto max-h-[85vh] w-full object-contain"
          unoptimized={isSupabaseStorageUrl(coverUrl)}
        />
      </div>
    </div>,
    document.body
  );
}