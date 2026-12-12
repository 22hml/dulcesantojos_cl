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
            backgroundColor: i % 2 === 0 ? "var(--gold)" : "#e74c3c",
            animationDelay: `${(i % 5) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}