"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  ConfigStepId,
  ExperienciaCatalog,
  WowConcept,
} from "@/lib/experiencia-wow/types";
import { formatCLP } from "@/lib/experiencia-wow/catalog";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import { useReducedMotion } from "./useReducedMotion";

const STEPS: { id: ConfigStepId; label: string }[] = [
  { id: "tamano", label: "Tamaño" },
  { id: "bizcocho", label: "Bizcocho" },
  { id: "relleno", label: "Relleno" },
  { id: "decoracion", label: "Decoración" },
  { id: "impresion", label: "Impresión" },
  { id: "fecha", label: "Fecha" },
  { id: "resumen", label: "Resumen" },
];

const PRINT_FEE_EJEMPLO = 12000;

type Selections = {
  sizeId?: string;
  flavorId?: string;
  fillingId?: string;
  decorId?: string;
  date?: string;
};

type Props = {
  concepto: WowConcept;
  catalog: ExperienciaCatalog;
  initialStep?: ConfigStepId;
  seedDemo?: boolean;
};

export default function ConfiguratorFlow({
  concepto,
  catalog,
  initialStep = "tamano",
  seedDemo = false,
}: Props) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState<ConfigStepId>(initialStep);
  const [sel, setSel] = useState<Selections>({});
  const [printPreview, setPrintPreview] = useState<string | null>(null);

  useEffect(() => {
    setStep(initialStep);
  }, [initialStep]);

  useEffect(() => {
    if (!seedDemo) return;
    const size =
      catalog.sizeOptions.find((o) => o.origin === "catalogo") ??
      catalog.sizeOptions[0];
    setSel({
      sizeId: size?.id,
      flavorId: catalog.cakeFlavors[0]?.id,
      fillingId: catalog.fillings[0]?.id,
      decorId: catalog.decorStyles[0]?.id,
      date: (() => {
        const d = new Date();
        d.setDate(d.getDate() + catalog.leadTimeDaysMin + 2);
        return d.toISOString().slice(0, 10);
      })(),
    });
  }, [seedDemo, catalog]);

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  const base = catalog.sizeOptions.find((x) => x.id === sel.sizeId)?.priceDelta ?? 0;
  const flavorDelta =
    catalog.cakeFlavors.find((x) => x.id === sel.flavorId)?.priceDelta ?? 0;
  const fillDelta =
    catalog.fillings.find((x) => x.id === sel.fillingId)?.priceDelta ?? 0;
  const decorDelta =
    catalog.decorStyles.find((x) => x.id === sel.decorId)?.priceDelta ?? 0;
  const printDelta = printPreview ? PRINT_FEE_EJEMPLO : 0;
  const total = base + flavorDelta + fillDelta + decorDelta + printDelta;
  const deposit = Math.round((total * catalog.depositPercent) / 100);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + catalog.leadTimeDaysMin);
    return d.toISOString().slice(0, 10);
  }, [catalog.leadTimeDaysMin]);

  const shellClass =
    concepto === "a"
      ? "min-h-dvh bg-black text-white pb-28"
      : "min-h-dvh bg-[#0f0d0b] text-theme pb-28";

  const cardClass =
    concepto === "a"
      ? "rounded-2xl border border-white/10 bg-white/5"
      : "rounded-2xl border border-gold/20 bg-theme-card";

  const onPrintFile = (file: File | null) => {
    if (printPreview) URL.revokeObjectURL(printPreview);
    if (!file) {
      setPrintPreview(null);
      return;
    }
    setPrintPreview(URL.createObjectURL(file));
  };

  const advance = () => {
    if (stepIndex < STEPS.length - 1) setStep(STEPS[stepIndex + 1].id);
  };

  return (
    <div className={shellClass}>
      <header className="sticky top-0 z-30 border-b border-gold/15 bg-theme-nav/95 px-4 py-3 backdrop-blur-md">
        <p className="text-[0.62rem] uppercase tracking-[0.18em] text-gold">
          {concepto === "a" ? "Arma tu torta" : "Pide tu torta"}
        </p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {STEPS.map((s, i) => (
            <span
              key={s.id}
              className={`block h-1 flex-1 rounded-full ${i <= stepIndex ? "bg-gold" : "bg-white/10"}`}
            />
          ))}
        </div>
        <p className="mt-2 text-sm font-semibold">{STEPS[stepIndex]?.label}</p>
      </header>

      <div className="px-4 py-5">
        {step === "tamano" && (
          <OptionCards
            cardClass={cardClass}
            options={catalog.sizeOptions}
            selected={sel.sizeId}
            onSelect={(id) => setSel((p) => ({ ...p, sizeId: id }))}
            withThumb
          />
        )}
        {step === "bizcocho" && (
          <OptionRows
            cardClass={cardClass}
            options={catalog.cakeFlavors}
            selected={sel.flavorId}
            onSelect={(id) => setSel((p) => ({ ...p, flavorId: id }))}
          />
        )}
        {step === "relleno" && (
          <OptionRows
            cardClass={cardClass}
            options={catalog.fillings}
            selected={sel.fillingId}
            onSelect={(id) => setSel((p) => ({ ...p, fillingId: id }))}
          />
        )}
        {step === "decoracion" && (
          <DecorGrid
            cardClass={cardClass}
            options={catalog.decorStyles}
            selected={sel.decorId}
            onSelect={(id) => setSel((p) => ({ ...p, decorId: id }))}
          />
        )}
        {step === "impresion" && (
          <PrintStep
            cardClass={cardClass}
            preview={printPreview}
            reduced={reduced}
            onFile={onPrintFile}
          />
        )}
        {step === "fecha" && (
          <div className={`${cardClass} p-4`}>
            <p className="text-[0.78rem] text-gray">
              Anticipación mínima:{" "}
              <strong className="text-gold">
                {catalog.leadTimeDaysMin} días
              </strong>{" "}
              <span className="text-amber-400">(EJEMPLO)</span>
            </p>
            <label className="mt-4 block text-sm font-medium">
              Fecha de entrega / retiro
              <input
                type="date"
                min={minDate}
                value={sel.date ?? ""}
                onChange={(e) =>
                  setSel((p) => ({ ...p, date: e.target.value }))
                }
                className="mt-2 w-full rounded-lg border border-border bg-theme-input px-3 py-3 text-theme"
              />
            </label>
          </div>
        )}
        {step === "resumen" && (
          <Summary
            cardClass={cardClass}
            catalog={catalog}
            sel={sel}
            total={total}
            deposit={deposit}
            hasPrint={Boolean(printPreview)}
          />
        )}
      </div>

      <footer className="fixed bottom-0 left-0 right-0 border-t border-gold/20 bg-theme-nav/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-gray">Total ref.</span>{" "}
            <span className="font-bebas text-xl text-gold">
              {formatCLP(total)}
            </span>
          </div>
          {step !== "resumen" ? (
            <button
              type="button"
              disabled={!canAdvance(step, sel)}
              onClick={advance}
              className="rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-black disabled:opacity-40"
            >
              Continuar
            </button>
          ) : (
            <button
              type="button"
              className="rounded-full bg-[#009ee3] px-4 py-2.5 text-sm font-bold text-white"
            >
              Pagar abono {formatCLP(deposit)}
            </button>
          )}
        </div>
        <p className="mt-1 text-center text-[0.6rem] text-gray">
          UI prototipo · Mercado Pago sin conexión real
        </p>
      </footer>
    </div>
  );
}

function canAdvance(step: ConfigStepId, sel: Selections) {
  switch (step) {
    case "tamano":
      return Boolean(sel.sizeId);
    case "bizcocho":
      return Boolean(sel.flavorId);
    case "relleno":
      return Boolean(sel.fillingId);
    case "decoracion":
      return Boolean(sel.decorId);
    case "impresion":
      return true;
    case "fecha":
      return Boolean(sel.date);
    default:
      return true;
  }
}

function OriginTag({ origin }: { origin: "catalogo" | "ejemplo" }) {
  return origin === "catalogo" ? (
    <span className="rounded bg-gold/20 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase text-gold">
      Catálogo
    </span>
  ) : (
    <span className="rounded border border-amber-500/40 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase text-amber-400">
      Ejemplo
    </span>
  );
}

function OptionCards({
  options,
  selected,
  onSelect,
  cardClass,
  withThumb,
}: {
  options: ExperienciaCatalog["sizeOptions"];
  selected?: string;
  onSelect: (id: string) => void;
  cardClass: string;
  withThumb?: boolean;
}) {
  return (
    <ul className="space-y-3">
      {options.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onSelect(o.id)}
            className={`flex w-full gap-3 p-3 text-left transition ${cardClass} ${
              selected === o.id ? "ring-2 ring-gold" : ""
            }`}
          >
            {withThumb && o.imageUrl && (
              <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={o.imageUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="64px"
                  unoptimized={isSupabaseStorageUrl(o.imageUrl)}
                />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{o.label}</span>
                <OriginTag origin={o.origin} />
              </span>
              {o.subtitle && (
                <span className="mt-0.5 block text-[0.72rem] text-gray">
                  {o.subtitle}
                </span>
              )}
              <span className="mt-1 block font-bebas text-lg text-gold">
                {o.origin === "catalogo"
                  ? formatCLP(o.priceDelta)
                  : `Ref. ${formatCLP(o.priceDelta)}`}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function OptionRows({
  options,
  selected,
  onSelect,
  cardClass,
}: {
  options: ExperienciaCatalog["cakeFlavors"];
  selected?: string;
  onSelect: (id: string) => void;
  cardClass: string;
}) {
  return (
    <ul className="space-y-2">
      {options.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onSelect(o.id)}
            className={`flex w-full items-center justify-between p-3 ${cardClass} ${
              selected === o.id ? "ring-2 ring-gold" : ""
            }`}
          >
            <span className="text-left">
              <span className="flex items-center gap-2">
                <span className="font-medium">{o.label}</span>
                <OriginTag origin={o.origin} />
              </span>
              {o.subtitle && (
                <span className="block text-[0.68rem] text-gray">
                  {o.subtitle}
                </span>
              )}
            </span>
            <span className="text-sm text-gold">
              {o.priceDelta > 0 ? `+${formatCLP(o.priceDelta)}` : "Incl."}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function DecorGrid({
  options,
  selected,
  onSelect,
  cardClass,
}: {
  options: ExperienciaCatalog["decorStyles"];
  selected?: string;
  onSelect: (id: string) => void;
  cardClass: string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {options.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onSelect(o.id)}
            className={`overflow-hidden text-left ${cardClass} ${
              selected === o.id ? "ring-2 ring-gold" : ""
            }`}
          >
            <span className="relative block aspect-[4/5] w-full">
              <Image
                src={o.imageUrl}
                alt={o.label}
                fill
                className="object-cover"
                sizes="180px"
                unoptimized={isSupabaseStorageUrl(o.imageUrl)}
              />
            </span>
            <span className="block p-2">
              <span className="line-clamp-2 text-[0.68rem] font-medium">
                {o.label}
              </span>
              <OriginTag origin={o.origin} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function PrintStep({
  cardClass,
  preview,
  onFile,
  reduced,
}: {
  cardClass: string;
  preview: string | null;
  onFile: (f: File | null) => void;
  reduced: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className={`${cardClass} p-4`}>
        <p className="text-sm font-medium">Impresión comestible (opcional)</p>
        <p className="mt-1 text-[0.75rem] text-gray">
          Sube tu foto para verla en la torta. Cargo ref.{" "}
          <span className="text-amber-400">
            EJEMPLO +{formatCLP(PRINT_FEE_EJEMPLO)}
          </span>
        </p>
        <input
          type="file"
          accept="image/*"
          className="mt-3 w-full text-[0.75rem]"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
      </div>
      <div
        className={`${cardClass} relative mx-auto aspect-square max-w-[280px] overflow-hidden`}
      >
        <Image
          src="https://iomfwdfnsvtletdlkqpa.supabase.co/storage/v1/object/public/products/1796138844071-ab0772ika3a.jpeg"
          alt="Mock torta base"
          fill
          className={`object-cover ${reduced ? "" : "wow-print-pulse"}`}
          sizes="280px"
          unoptimized
        />
        {preview ? (
          <span className="pointer-events-none absolute left-1/2 top-[38%] block h-[28%] w-[42%] -translate-x-1/2 overflow-hidden rounded-lg border-2 border-white/80 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Vista previa impresión"
              className="h-full w-full object-cover"
            />
          </span>
        ) : (
          <p className="absolute inset-x-0 bottom-3 text-center text-[0.65rem] text-white drop-shadow">
            Aquí verás tu imagen en la torta
          </p>
        )}
      </div>
    </div>
  );
}

function Summary({
  cardClass,
  catalog,
  sel,
  total,
  deposit,
  hasPrint,
}: {
  cardClass: string;
  catalog: ExperienciaCatalog;
  sel: Selections;
  total: number;
  deposit: number;
  hasPrint: boolean;
}) {
  const size = catalog.sizeOptions.find((x) => x.id === sel.sizeId);
  const flavor = catalog.cakeFlavors.find((x) => x.id === sel.flavorId);
  const fill = catalog.fillings.find((x) => x.id === sel.fillingId);
  const decor = catalog.decorStyles.find((x) => x.id === sel.decorId);

  const row = (label: string, value?: string) =>
    value ? (
      <div key={label} className="flex justify-between gap-2 text-[0.78rem]">
        <span className="text-gray">{label}</span>
        <span className="text-right font-medium">{value}</span>
      </div>
    ) : null;

  return (
    <div className={`space-y-4 ${cardClass} p-4`}>
      <h2 className="font-bebas text-xl tracking-wide text-gold">Resumen</h2>
      {row("Tamaño", size?.label)}
      {row("Bizcocho", flavor?.label)}
      {row("Relleno", fill?.label)}
      {row("Decoración", decor?.label)}
      {row("Impresión", hasPrint ? "Sí (EJEMPLO)" : "No")}
      {row("Fecha", sel.date)}
      <hr className="border-border" />
      <div className="flex justify-between font-bebas text-2xl">
        <span>Total ref.</span>
        <span className="text-gold">{formatCLP(total)}</span>
      </div>
      <p className="text-[0.72rem] text-gray">
        Abono{" "}
        <strong className="text-gold">
          {catalog.depositPercent}% (
          {catalog.depositPercentOrigin.toUpperCase()})
        </strong>
        : {formatCLP(deposit)} — saldo al retirar o despacho.
      </p>
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#009ee3] py-3.5 text-sm font-bold text-white"
      >
        Mercado Pago — abono (demo)
      </button>
      <Link
        href="/"
        className="block text-center text-[0.72rem] text-gray underline"
      >
        Volver al sitio actual
      </Link>
    </div>
  );
}