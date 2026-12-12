import ConfiguratorFlow from "@/components/experiencia-wow/ConfiguratorFlow";
import ExperienciaSubShell from "@/components/experiencia-wow/ExperienciaSubShell";
import { getExperienciaCatalog } from "@/lib/experiencia-wow/data";
import type { ConfigStepId } from "@/lib/experiencia-wow/types";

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

type Props = { searchParams: { paso?: string; seed?: string } };

export default async function ArmaTuTortaPage({ searchParams }: Props) {
  const catalog = await getExperienciaCatalog();
  const pasoRaw = searchParams.paso?.trim();
  const initialStep =
    pasoRaw && STEPS.includes(pasoRaw as ConfigStepId)
      ? (pasoRaw as ConfigStepId)
      : "tamano";

  return (
    <ExperienciaSubShell title="Arma tu torta">
      <ConfiguratorFlow
        concepto="a"
        catalog={catalog}
        initialStep={initialStep}
        seedDemo={searchParams.seed === "1"}
      />
    </ExperienciaSubShell>
  );
}