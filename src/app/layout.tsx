import type { Metadata, Viewport } from "next";
import { Mulish, Parisienne, Playfair_Display } from "next/font/google";
import Navegacion from "@/components/Navegacion";
import Pie from "@/components/Pie";
import { ProveedorIdioma } from "@/components/Idioma";
import RegistrarSW from "@/components/RegistrarSW";
import "./globals.css";

// Títulos de revista, texto cómodo de leer y una firma manuscrita (esta última, solo en detalles)
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

const mulish = Mulish({ variable: "--font-mulish", subsets: ["latin"] });
const parisienne = Parisienne({ variable: "--font-parisienne", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Luna Brillante Tejidos",
  description: "Patrones de crochet, diseño de prendas y tu asistente de tejido con IA.",
  icons: { apple: "/icons/apple-touch-icon.png" },
  robots: { index: false, follow: false }, // versión de prueba: que no aparezca en Google
};

export const viewport: Viewport = {
  themeColor: "#fbf6f0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${playfair.variable} ${mulish.variable} ${parisienne.variable} antialiased`}>
        <ProveedorIdioma>
          <RegistrarSW />
          <Navegacion />
          <main className="mx-auto max-w-6xl px-5 pt-8 md:pt-12">{children}</main>
          <Pie />
        </ProveedorIdioma>
      </body>
    </html>
  );
}
