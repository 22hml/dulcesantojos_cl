import { MayoristaScreen } from "@/components/experiencia-wow/screens/MoreScreens";

export const dynamic = "force-dynamic";

type Props = { searchParams: { v?: string } };

export default function MayoristaPage({ searchParams }: Props) {
  const view = searchParams.v === "panel" ? "panel" : "landing";
  return <MayoristaScreen view={view} />;
}