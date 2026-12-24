import type { Metadata } from 'next';
import AnalyticsScripts from '@/components/analytics/AnalyticsScripts';
import './globals.css';
import GlobalSessionBar from '@/components/GlobalSessionBar';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: { icon: "/icon-c13.svg", apple: "/icon-c13.svg" },
  openGraph: {
    title: "Portal Comuna 13 · Ciudadela Turística y Comercial 3D",
    description: "Explora los 33 comercios emblemáticos, miradores, arte urbano y experiencias reales de la Comuna 13 de Medellín en 3D.",
    images: ["/icon-c13.svg"],
  },
  title: 'Portal Comuna 13',
  manifest: '/manifest.json',
  description: 'Portal de aliados, experiencias y directorio de la Comuna 13',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body><GlobalSessionBar />
          {children}        <AnalyticsScripts />
      </body>
    </html>
  );
}
