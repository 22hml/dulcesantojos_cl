import type { Metadata } from "next";
import ExperienceShell from "@/components/experiencia-wow/ExperienceShell";

export const metadata: Metadata = {
  title: "Prototipo experiencia | Dulces Antojos",
  robots: { index: false, follow: false },
};

export default function ExperienciaWowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ExperienceShell>{children}</ExperienceShell>;
}