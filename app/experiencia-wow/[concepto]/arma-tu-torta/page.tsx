import { notFound } from "next/navigation";
import ConfiguratorFlow from "@/components/experiencia-wow/ConfiguratorFlow";
import PrototypeBanner from "@/components/experiencia-wow/PrototypeBanner";
import { getExperienciaCatalog } from "@/lib/experiencia-wow/data";
import type { ConfigStepId, WowConcept } from "@/lib/experiencia-wow/types";

export const dynamic = "force-dynamic";

const STEPS: ConfigStepId[] = [
  "tamano",
  "bizcocho",
  "relleno",
  "decoracion",
  "impresion",
  "fecha",
  "resumen",
];

type Props = {
  params: { concepto: string };
  searchParams: { paso?: string; seed?: string };
};

export default async function ArmaTuTortaPage({ params, searchParams }: Props) {
  const concepto = params.concepto === "a" || params.concepto === "b"
    ? (params.concepto as WowConcept)
    : null;
  if (!concepto) notFound();

  const pasoRaw = searchParams.paso?.trim();
  const initialStep =
    pasoRaw && STEPS.includes(pasoRaw as ConfigStepId)
      ? (pasoRaw as ConfigStepId)
      : "tamano";

  const catalog = await getExperienciaCatalog();

  return (
    <>
      <PrototypeBanner concepto={concepto} />
      <ConfiguratorFlow
        concepto={concepto}
        catalog={catalog}
        initialStep={initialStep}
        seedDemo={searchParams.seed === "1"}
      />
    </>
  );
}