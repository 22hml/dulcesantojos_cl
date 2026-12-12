import UnifiedExperienceHome from "@/components/experiencia-wow/UnifiedExperienceHome";
import ExperienceShell from "@/components/experiencia-wow/ExperienceShell";
import { getExperienciaCatalog } from "@/lib/experiencia-wow/data";
import { isNavidadSeasonActive } from "@/lib/seasonal";
import { isNavidadFestiveEnabled } from "@/lib/navidad-festive";

export default async function ExperienciaHomeEntry() {
  const catalog = await getExperienciaCatalog();
  const showNavidadFestive =
    isNavidadSeasonActive() && isNavidadFestiveEnabled();

  return (
    <ExperienceShell>
      <UnifiedExperienceHome
        catalog={catalog}
        showNavidadFestive={showNavidadFestive}
        showAssistant
      />
    </ExperienceShell>
  );
}