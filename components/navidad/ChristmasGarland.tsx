type Props = {
  className?: string;
};

export default function ChristmasGarland({ className = "" }: Props) {
  const bulbs = 14;

  return (
    <svg
      className={`pointer-events-none w-full text-gold ${className}`}
      viewBox="0 0 400 28"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0,18 Q50,4 100,16 T200,14 T300,18 T400,12"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth="2"
      />
      {Array.from({ length: bulbs }, (_, i) => {
        const x = 12 + (i * (376 / (bulbs - 1)));
        const y = 14 + Math.sin(i * 0.9) * 5;
        const fill =
          i % 3 === 0 ? "#e8a820" : i % 3 === 1 ? "#c41e3a" : "#f5f5f5";
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={3.2}
            fill={fill}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
}