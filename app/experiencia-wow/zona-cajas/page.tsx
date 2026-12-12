import ExperienciaSubShell from "@/components/experiencia-wow/ExperienciaSubShell";
import ZonaCajasScreen from "@/components/experiencia-wow/screens/ZonaCajasScreen";
import { getExperienciaProducts } from "@/lib/experiencia-wow/data";

export const dynamic = "force-dynamic";

type Props = { searchParams: { v?: string } };

export default async function ZonaCajasPage({ searchParams }: Props) {
  const products = await getExperienciaProducts();
  const view = searchParams.v === "producto" ? "producto" : "finder";

  return (
    <ExperienciaSubShell title="Zona de cajas">
      <ZonaCajasScreen products={products} view={view} />
    </ExperienciaSubShell>
  );
}