import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aurora Labs AI — Plataforma Pedagógica Inteligente",
  description: "Espacio de trabajo inteligente con IA y Búsqueda Web para Educación Parvularia en Chile (BCEP, MBE EP, DUA y APA 7)."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}