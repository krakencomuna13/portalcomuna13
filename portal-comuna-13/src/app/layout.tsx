import type { Metadata } from 'next';
import AnalyticsScripts from '@/components/analytics/AnalyticsScripts';
import './globals.css';
import GlobalSessionBar from '@/components/GlobalSessionBar';

export const metadata: Metadata = {
  icons: { icon: "/logo-c13.jpeg", apple: "/logo-c13.jpeg" },
  openGraph: {
    title: "Portal Comuna 13 · Ciudadela Turística y Comercial 3D",
    description: "Explora los 33 comercios emblemáticos, miradores, arte urbano y experiencias reales de la Comuna 13 de Medellín en 3D.",
    images: ["/logo-c13.jpeg"],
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
