"use client";

import Link from "next/link";
import PrototypeBanner from "./PrototypeBanner";

type Props = {
  children: React.ReactNode;
  title?: string;
  hideBrand?: boolean;
};

export default function ExperienceShell({
  children,
  title,
  hideBrand,
}: Props) {
  return (
    <div className="min-h-dvh bg-black text-white">
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md">
        <PrototypeBanner />
        {!hideBrand && (
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <Link href="/experiencia-wow" className="font-script text-xl text-gold">
              Dulces Antojos
            </Link>
            {title ? (
              <span className="max-w-[52%] truncate text-right text-[0.62rem] uppercase tracking-widest text-white/50">
                {title}
              </span>
            ) : null}
          </div>
        )}
      </header>
      {children}
    </div>
  );
}