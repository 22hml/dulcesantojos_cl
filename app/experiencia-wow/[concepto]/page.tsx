import { notFound } from "next/navigation";
import ExperienceHome from "@/components/experiencia-wow/ExperienceHome";
import PrototypeBanner from "@/components/experiencia-wow/PrototypeBanner";
import { getExperienciaCatalog } from "@/lib/experiencia-wow/data";
import type { WowConcept } from "@/lib/experiencia-wow/types";
import { isNavidadSeasonActive } from "@/lib/seasonal";
import { isNavidadFestiveEnabled } from "@/lib/navidad-festive";

export const dynamic = "force-dynamic";

type Props = {
  params: { concepto: string };
};

function parseConcepto(raw: string): WowConcept | null {
  if (raw === "a" || raw === "b") return raw;
  return null;
}

export default async function ExperienciaHomePage({ params }: Props) {
  const concepto = parseConcepto(params.concepto);
  if (!concepto) notFound();

  const catalog = await getExperienciaCatalog();
  const showNavidadFestive =
    isNavidadSeasonActive() && isNavidadFestiveEnabled();

  return (
    <>
      <PrototypeBanner concepto={concepto} />
      <ExperienceHome
        concepto={concepto}
        catalog={catalog}
        showNavidadFestive={showNavidadFestive}
      />
    </>
  );
}