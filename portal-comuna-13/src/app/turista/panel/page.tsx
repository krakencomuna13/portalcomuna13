'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';

const STORAGE_FAVS = 'pc13_favoritos_nodos';

export default function TuristaPanelPage() {
  const [favoritosIds, setFavoritosIds] = useState<number[]>([1, 8, 19]);
  const [codigoPase, setCodigoPase] = useState<string>('PC13-TUR-9013');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAVS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setFavoritosIds(parsed);
      }
      const idAleatorio = Math.floor(1000 + Math.random() * 9000);
      setCodigoPase(`PC13-TUR-${idAleatorio}`);
    } catch {
      // Ignorar errores de almacenamiento local en navegación restringida
    }
  }, []);

  const toggleFavorito = (id: number) => {
    setFavoritosIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_FAVS, JSON.stringify(next));
      } catch {
        // Ignorar errores de escritura
      }
      return next;
    });
  };

  const nodosFavoritos: NodoComuna13[] = DIRECTORIO_33.filter((n) =>
    favoritosIds.includes(n.id)
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Panel Turista · Portal Comuna 13</h1>
          <p className="text-xs text-slate-400">
            Favoritos del territorio, pase QR/NFC de visitante y acceso rápido al mapa 3D
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/"
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Ver Mapa 3D y 33 Nodos
          </Link>
          <Link
            href="/acceso"
            className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200 hover:bg-slate-900"
          >
            Cambiar Rol / Cuenta
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-amber-400">Pase QR / NFC Activo</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{codigoPase}</p>
          <p className="mt-2 text-xs text-slate-400">
            Presenta este código en comercios aliados de Escaleras Eléctricas y La Independencia.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-cyan-400">Nodos Guardados</p>
          <p className="mt-2 text-2xl font-bold text-white">{nodosFavoritos.length}</p>
          <p className="mt-2 text-xs text-slate-400">
            Comercios, cafés, miradores y guías guardados para tu recorrido.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-emerald-400">Impacto Local</p>
          <p className="mt-2 text-2xl font-bold text-white">90% / 10%</p>
          <p className="mt-2 text-xs text-slate-400">
            90% directo al aliado local y 10% destinado a la operación de Portal Comuna 13.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-12">
        <h2 className="mb-4 text-lg font-semibold">Tus Nodos Favoritos</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {nodosFavoritos.map((nodo) => (
            <article
              key={nodo.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                    {nodo.categoria}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorito(nodo.id)}
                    className="text-xs text-rose-400 hover:underline"
                  >
                    Quitar
                  </button>
                </div>
                <h3 className="mt-2 font-semibold text-white">{nodo.nombre}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  {nodo.direccion} · {nodo.barrio}
                </p>
                <p className="mt-1 text-xs text-slate-400">Horario: {nodo.horario}</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 text-xs">
                <a
                  href={nodo.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:underline"
                >
                  Abrir en Maps
                </a>
                <Link href="/" className="text-amber-400 hover:underline">
                  Ubicar en 3D
                </Link>
              </div>
            </article>
          ))}
        </div>

        <h2 className="mb-4 mt-10 text-lg font-semibold">Agregar Más Nodos del Directorio</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DIRECTORIO_33.filter((n) => !favoritosIds.includes(n.id))
            .slice(0, 9)
            .map((nodo) => (
              <div
                key={nodo.id}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/40 px-4 py-3 text-xs"
              >
                <div className="pr-3">
                  <p className="font-medium text-white">{nodo.nombre}</p>
                  <p className="text-slate-400">{nodo.categoria}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavorito(nodo.id)}
                  className="shrink-0 rounded-md border border-amber-500/40 px-2.5 py-1 font-medium text-amber-300 hover:bg-amber-500/10"
                >
                  + Guardar
                </button>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
