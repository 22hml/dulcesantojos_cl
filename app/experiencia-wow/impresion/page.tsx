import { ImpresionScreen } from "@/components/experiencia-wow/screens/MoreScreens";
import { getExperienciaProducts } from "@/lib/experiencia-wow/data";

export const dynamic = "force-dynamic";

type Props = { searchParams: { v?: string } };

export default async function ImpresionPage({ searchParams }: Props) {
  const products = await getExperienciaProducts();
  const view = searchParams.v === "carrito" ? "carrito" : "preview";

  return <ImpresionScreen products={products} view={view} />;
}