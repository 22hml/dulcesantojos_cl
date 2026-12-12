"use client";

import { usePathname } from "next/navigation";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { buildConsultWhatsAppUrl } from "@/lib/whatsapp";

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const href = buildConsultWhatsAppUrl();

  if (
    !href ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/experiencia-wow")
  ) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-4 z-[550] flex h-14 w-14 items-center justify-center rounded-full bg-wa text-white shadow-lg shadow-black/30 ring-2 ring-wa/40 transition hover:scale-105 hover:brightness-110 active:scale-95 sm:bottom-6 sm:right-6"
      aria-label="Consultar por WhatsApp"
      title="WhatsApp"
    >
      <WhatsAppIcon size={28} className="text-white" />
    </a>
  );
}