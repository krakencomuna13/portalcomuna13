'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { DirectorioNodos } from '@/components/portal/DirectorioNodos';

const DioramaEscaleras = dynamic(
  () => import('@/components/three/DioramaEscaleras'),
  { ssr: false }
);

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Portal Comuna 13</h1>
          <p className="text-xs text-slate-400">
            Sector Escaleras Eléctricas y La Independencia · 33 nodos territoriales
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/acceso"
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Acceso Turista / Comercio / Admin
          </Link>
          <Link
            href="/aliados/dashboard"
            className="rounded-lg border border-slate-700 px-4 py-2 hover:bg-slate-900"
          >
            Panel Aliados (90/10)
          </Link>
        </nav>
      </header>

      <section className="h-[520px] w-full border-b border-slate-800">
        <DioramaEscaleras />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-8">
        <DirectorioNodos />
      </section>
    </main>
  );
}
