import type { Metadata } from 'next';
import './globals.css';
import GlobalSessionBar from '@/components/GlobalSessionBar';

export const metadata: Metadata = {
  title: 'Portal Comuna 13',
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
