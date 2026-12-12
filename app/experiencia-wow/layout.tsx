import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Experiencia | Dulces Antojos",
  robots: { index: false, follow: false },
};

export default function ExperienciaWowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}