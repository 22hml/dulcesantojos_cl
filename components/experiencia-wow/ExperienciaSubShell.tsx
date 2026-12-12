import ExperienceShell from "@/components/experiencia-wow/ExperienceShell";
import MobileStickyBar from "@/components/experiencia-wow/MobileStickyBar";

type Props = {
  children: React.ReactNode;
  title?: string;
};

export default function ExperienciaSubShell({ children, title }: Props) {
  return (
    <>
      <ExperienceShell title={title}>{children}</ExperienceShell>
      <MobileStickyBar
        primaryHref="/experiencia-wow/arma-tu-torta"
        primaryLabel="Arma tu torta"
      />
    </>
  );
}