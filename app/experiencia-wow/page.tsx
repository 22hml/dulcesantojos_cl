import UnifiedExperienceHome from "@/components/experiencia-wow/UnifiedExperienceHome";
import { getExperienciaCatalog } from "@/lib/experiencia-wow/data";
import { isNavidadSeasonActive } from "@/lib/seasonal";
import { isNavidadFestiveEnabled } from "@/lib/navidad-festive";

export const dynamic = "force-dynamic";

export default async function ExperienciaHomePage() {
  const catalog = await getExperienciaCatalog();
  const showNavidadFestive =
    isNavidadSeasonActive() && isNavidadFestiveEnabled();

  return (
    <UnifiedExperienceHome
      catalog={catalog}
      showNavidadFestive={showNavidadFestive}
      showAssistant
    />
  );
}