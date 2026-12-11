'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { DirectorioNodos } from '@/components/portal/DirectorioNodos';
import { NodoComuna13 } from '@/data/directorio33';
import { ParcelaPropiedad, useParcelas3D } from '@/data/parcelas3D';

const DioramaEscaleras = dynamic(
  () => import('@/components/three/DioramaEscaleras'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
        Cargando Diorama 3D Comuna 13...
      </div>
    ),
  }
);

export default function HomePage() {
  const { parcelas } = useParcelas3D();
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(19);
  const [parcelaManualId, setParcelaManualId] = useState<string | null>(null);

  const parcelaVinculada = useMemo(() => {
    if (parcelaManualId) {
      const encontrada = parcelas.find((p) => p.id === parcelaManualId);
      if (encontrada) return encontrada.id;
    }
    if (seleccionadoId === null) return null;
    return parcelas.find((p) => p.nodoId === seleccionadoId)?.id ?? null;
  }, [parcelas, parcelaManualId, seleccionadoId]);

  const handleSeleccionar = (nodo: NodoComuna13) => {
    setParcelaManualId(null);
    setSeleccionadoId((prev) => (prev === nodo.id ? null : nodo.id));
  };

  const handleSeleccionarParcela = (parcela: ParcelaPropiedad) => {
    setParcelaManualId((prev) => (prev === parcela.id ? null : parcela.id));
    if (parcela.nodoId !== null) {
      setSeleccionadoId(parcela.nodoId);
    }
  };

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
          <Link
            href="/admin/parcelas"
            className="rounded-lg border border-cyan-500/50 bg-cyan-950/40 px-4 py-2 font-semibold text-cyan-200 hover:bg-cyan-900/50"
          >
            Parcelas 3D (Admin)
          </Link>
        </nav>
      </header>

      <section className="h-[520px] w-full border-b border-slate-800">
        <DioramaEscaleras
          seleccionadoId={seleccionadoId}
          onSeleccionar={handleSeleccionar}
          parcelaSeleccionadaId={parcelaVinculada}
          onSeleccionarParcela={handleSeleccionarParcela}
        />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-8">
        <DirectorioNodos
          seleccionadoId={seleccionadoId}
          onSeleccionar={handleSeleccionar}
        />
      </section>
    </main>
  );
}
