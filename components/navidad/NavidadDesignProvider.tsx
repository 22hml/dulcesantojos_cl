"use client";

import { createContext, useContext, useMemo } from "react";
import type { NavidadDesignVariant } from "@/lib/navidad-design";

const NavidadDesignContext = createContext<NavidadDesignVariant | null>(null);

export function NavidadDesignProvider({
  variant,
  children,
}: {
  variant: NavidadDesignVariant;
  children: React.ReactNode;
}) {
  const value = useMemo(() => variant, [variant]);
  return (
    <NavidadDesignContext.Provider value={value}>
      <div data-navidad-variant={variant} className="contents">
        {children}
      </div>
    </NavidadDesignContext.Provider>
  );
}

export function useNavidadDesign(): NavidadDesignVariant | null {
  return useContext(NavidadDesignContext);
}