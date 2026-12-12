"use client";

import { useNavidadDesign } from "./NavidadDesignProvider";

export default function ChristmasLights({ className = "" }: { className?: string }) {
  const variant = useNavidadDesign();
  if (!variant || variant === "a") return null;

  const count = variant === "b" ? 16 : 11;
  const bright = variant === "b";

  return (
    <div
      className={`pointer-events-none flex w-full justify-between gap-1 px-1 ${className}`}
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`navidad-light-bulb h-2 w-2 rounded-full ${
            bright ? "navidad-light-bulb--bright" : ""
          }`}
          style={{
            backgroundColor:
              i % 2 === 0 ? "var(--gold)" : bright ? "#e74c3c" : "#f8f8f8",
            animationDelay: `${(i % 5) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}