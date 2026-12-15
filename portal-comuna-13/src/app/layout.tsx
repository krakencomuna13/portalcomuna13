import type { Metadata } from 'next';
import './globals.css';
import GlobalSessionBar from '@/components/GlobalSessionBar';

export const metadata: Metadata = {
  title: 'Portal Comuna 13',
  manifest: '/manifest.json',
  icons: { icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>���️</text></svg>' },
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
          {children}</body>
    </html>
  );
}
