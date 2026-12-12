import { TalleresScreen } from "@/components/experiencia-wow/screens/MoreScreens";

export const dynamic = "force-dynamic";

type Props = { searchParams: { v?: string } };

export default function TalleresPage({ searchParams }: Props) {
  const view = searchParams.v === "reserva" ? "reserva" : "calendario";
  return <TalleresScreen view={view} />;
}