'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { DirectorioNodos } from '@/components/portal/DirectorioNodos';
import FichaComercioDrawer from '@/components/portal/FichaComercioDrawer';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';
import { useComercioYPlanoStore } from '@/data/comercioPlanoStore';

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
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);
  const [fichaAbierta, setFichaAbierta] = useState<boolean>(false);
  const [nfcAtribucion, setNfcAtribucion] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const nodoParam = Number(params.get('nodo'));
    const refParam = params.get('ref');
    const tagParam = params.get('tag');
    if (refParam) {
      localStorage.setItem('c13_nfc_ref', refParam);
      setNfcAtribucion('Pase VIP · ' + refParam);
    } else if (tagParam) {
      localStorage.setItem('c13_nfc_tag', tagParam);
      setNfcAtribucion('Acceso NFC · ' + tagParam);
    }
    if (nodoParam >= 1 && nodoParam <= 33) {
      setSeleccionadoId(nodoParam);
      setFichaAbierta(true);
    }
  }, []);

  const handleSeleccionar = (nodo: NodoComuna13) => {
    setSeleccionadoId(nodo.id);
    setFichaAbierta(true);
  };

  const { comercios: comerciosEditados } = useComercioYPlanoStore();
  const nodoActivo = useMemo(() => {
    const base = DIRECTORIO_33.find((n) => n.id === seleccionadoId) ?? null;
    if (!base) return null;
    const ed = comerciosEditados[base.id];
    if (!ed) return base;
    if (ed.visible === false || ed.eliminado) return null;
    return { ...base, nombre: ed.nombre || base.nombre, telefono: ed.telefono || base.telefono, direccion: ed.direccion || base.direccion };
  }, [seleccionadoId, comerciosEditados]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Portal Comuna 13</h1>
          <p className="text-xs text-slate-400">
            Vive la Comuna 13 · Arte, gastronomía, miradores y experiencias en vivo
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          {nfcAtribucion && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
              {nfcAtribucion}
            </span>
          )}
          <Link
            href="/acceso"
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Acceso Turista / Comercio
          </Link>
          <Link
            href="/aliados/dashboard"
            className="rounded-lg border border-slate-700 px-4 py-2 hover:bg-slate-900"
          >
            Panel Aliados
          </Link>
        </nav>
      </header>

      <section className="h-[520px] w-full border-b border-slate-800">
        <DioramaEscaleras
          seleccionadoId={seleccionadoId}
          onSeleccionar={handleSeleccionar}
        />
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 overflow-x-hidden">
        <DirectorioNodos
          seleccionadoId={seleccionadoId}
          onSeleccionar={handleSeleccionar}
        />
      </section>

      {fichaAbierta && (
        <FichaComercioDrawer
          nodo={nodoActivo}
          onClose={() => setFichaAbierta(false)}
        />
      )}
    </main>
  );
}
