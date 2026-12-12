export default function PrototypeBanner({ concepto }: { concepto: "a" | "b" }) {
  const label =
    concepto === "a"
      ? "Concepto A · Cinemático / inmersivo"
      : "Concepto B · Cálido / editorial";
  return (
    <div className="bg-gold/15 px-3 py-1.5 text-center text-[0.65rem] font-medium uppercase tracking-[0.14em] text-gold">
      Prototipo diseño — {label} — no producción
    </div>
  );
}