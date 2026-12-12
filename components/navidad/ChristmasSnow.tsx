"use client";

import { useNavidadDesign } from "./NavidadDesignProvider";

const FLAKE_COUNTS = { a: 12, b: 22, c: 16 } as const;

export default function ChristmasSnow() {
  const variant = useNavidadDesign();
  if (!variant) return null;
  const count = FLAKE_COUNTS[variant];

  return (
    <div
      className="navidad-snow pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="navidad-snowflake"
          style={{
            left: `${(i * 17 + 7) % 100}%`,
            animationDelay: `${(i % 7) * 0.45}s`,
            animationDuration: `${6 + (i % 5)}s`,
            opacity: variant === "b" ? 0.55 : 0.35,
            fontSize: variant === "a" ? "0.55rem" : "0.7rem",
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}