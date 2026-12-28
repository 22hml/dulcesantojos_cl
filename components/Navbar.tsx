"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { buildConsultWhatsAppUrl } from "@/lib/whatsapp";
import { useCart } from "@/context/CartContext";
import { useShopMode, type ShopMode } from "@/context/ShopModeContext";

type NavTab = ShopMode;

function ModeToggle({
  active,
  onChange,
  className = "",
}: {
  active: NavTab;
  onChange: (m: NavTab) => void;
  className?: string;
}) {
  const tabCls = (tab: NavTab) =>
    `min-w-0 flex-1 rounded px-1.5 py-2 font-outfit text-[0.58rem] font-semibold uppercase leading-tight tracking-wide transition xs:px-2 sm:px-2.5 sm:text-[0.68rem] md:text-[0.72rem] ${
      active === tab
        ? "bg-gold text-black"
        : "bg-transparent text-theme-muted hover:text-theme"
    }`;

  return (
    <div
      className={`flex w-full items-stretch gap-0.5 rounded-md border border-theme bg-theme-card p-0.5 sm:gap-1 sm:p-1 ${className}`}
      role="tablist"
      aria-label="Secciones de la tienda"
    >
      <button
        type="button"
        role="tab"
        aria-selected={active === "pasteleria"}
        onClick={() => onChange("pasteleria")}
        className={tabCls("pasteleria")}
      >
        <span aria-hidden>🎂</span>
        <span className="hidden min-[400px]:inline"> </span>
        <span className="hidden min-[400px]:inline">Pastelería</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === "shop"}
        onClick={() => onChange("shop")}
        className={tabCls("shop")}
      >
        <span aria-hidden>📦</span>
        <span className="hidden min-[400px]:inline"> </span>
        <span className="hidden min-[400px]:inline">Shop</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === "ebooks"}
        onClick={() => onChange("ebooks")}
        className={tabCls("ebooks")}
      >
        <span aria-hidden>📖</span>
        <span className="hidden min-[400px]:inline"> </span>
        <span className="hidden min-[400px]:inline">E-books</span>
      </button>
    </div>
  );
}

export default function Navbar() {
  const { itemCount, openCart } = useCart();
  const { mode, setMode, scrollToCatalog } = useShopMode();
  const pathname = usePathname();
  const router = useRouter();
  const waHref = buildConsultWhatsAppUrl();

  const activeTab: NavTab =
    pathname === "/ebooks" || pathname.startsWith("/ebooks/")
      ? "ebooks"
      : mode;

  function handleTabChange(next: NavTab) {
    if (next === "ebooks") {
      if (pathname !== "/ebooks") router.push("/ebooks");
      return;
    }

    setMode(next);

    if (pathname !== "/") {
      router.push(`/?mode=${next}`);
      return;
    }

    scrollToCatalog();
  }

  return (
    <header className="fixed top-0 z-[600] w-full max-w-[100vw] border-b border-gold/10 bg-theme-nav backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl min-w-0 items-center justify-between gap-1.5 px-2 py-2 sm:gap-2 sm:px-5 sm:py-0 sm:h-[68px]">
        <Link
          href="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="shrink-0"
        >
          <BrandLogo height={44} />
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center px-1 md:flex md:max-w-lg lg:max-w-xl">
          <ModeToggle active={activeTab} onChange={handleTabChange} />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded border border-wa/30 text-wa transition hover:border-wa hover:bg-wa/10"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <WhatsAppIcon size={20} />
            </a>
          )}
          <button
            type="button"
            onClick={openCart}
            className="flex max-w-[9.5rem] items-center gap-1 rounded bg-gold px-2 py-2 font-outfit text-[0.68rem] font-bold uppercase tracking-wide text-black transition hover:bg-gold-light min-[360px]:max-w-none min-[360px]:gap-1.5 min-[360px]:px-2.5 sm:gap-2 sm:px-4 sm:text-[0.8rem]"
          >
            <span className="shrink-0 sm:hidden">🛒</span>
            <span className="hidden truncate min-[360px]:inline">Carrito</span>
            <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-theme bg-theme-card px-1 text-[0.65rem] font-bold text-gold">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      <div className="border-t border-theme px-3 pb-2 pt-2 md:hidden">
        <ModeToggle active={activeTab} onChange={handleTabChange} />
      </div>
    </header>
  );
}