"use client";

import ChristmasGarland from "./ChristmasGarland";
import ChristmasLights from "./ChristmasLights";
import ChristmasSnow from "./ChristmasSnow";
import { useNavidadDesign } from "./NavidadDesignProvider";

export default function HeroChristmasDecor() {
  const variant = useNavidadDesign();
  if (!variant) return null;

  return (
    <>
      <ChristmasSnow />
      {variant !== "a" && (
        <div className="absolute left-0 right-0 top-[68px] z-[2] px-[4%] md:top-0 md:pt-[68px]">
          <ChristmasGarland variant={variant} className="h-5 sm:h-6" />
          <ChristmasLights className="mt-1 max-w-md mx-auto" />
        </div>
      )}
    </>
  );
}

export function HeroGridChristmasFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const variant = useNavidadDesign();
  if (!variant) return <>{children}</>;

  return (
    <div className="relative">
      {variant === "a" && (
        <div className="absolute -top-2 left-0 right-0 z-[3] sm:-top-3">
          <ChristmasGarland variant="a" className="h-4 sm:h-5" />
        </div>
      )}
      {variant === "b" ? (
        <div className="rounded-xl bg-gradient-to-br from-red-900/40 via-gold/20 to-green-900/30 p-1 shadow-[0_0_24px_rgba(232,168,32,0.12)]">
          {children}
        </div>
      ) : variant === "c" ? (
        <div className="rounded-xl border border-gold/25 bg-gold/5 p-1">
          <ChristmasGarland variant="c" className="mb-1 h-4" />
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}