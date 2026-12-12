export default function ChristmasLights({ className = "" }: { className?: string }) {
  const count = 16;

  return (
    <div
      className={`pointer-events-none flex w-full justify-between gap-1 px-1 ${className}`}
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="navidad-light-bulb navidad-light-bulb--bright h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              i % 3 === 0
                ? "var(--gold)"
                : i % 3 === 1
                  ? "#ef4444"
                  : "#4ade80",
            animationDelay: `${(i % 5) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}