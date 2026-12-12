export default function ChristmasSnow() {
  const count = 22;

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
            opacity: 0.55,
            fontSize: "0.7rem",
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}