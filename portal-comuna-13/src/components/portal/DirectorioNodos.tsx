'use client';

import React, { useState } from 'react';
import {
  CategoriaNodo,
  DIRECTORIO_33,
  NodoComuna13,
} from '@/data/directorio33';

const CATEGORIAS: Array<'Todos' | CategoriaNodo> = [
  'Todos',
  'Comida',
  'Café',
  'Turismo',
  'Guías',
  'Centros de Salud',
  'Bancos y Cajeros',
  'Alojamiento',
  'Transporte',
];

export function DirectorioNodos({
  seleccionadoId,
  onSeleccionar,
}: {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
}) {
  const [filtro, setFiltro] = useState<'Todos' | CategoriaNodo>('Todos');

  const filtrados =
    filtro === 'Todos'
      ? DIRECTORIO_33
      : DIRECTORIO_33.filter((n) => n.categoria === filtro);

  const activo =
    DIRECTORIO_33.find((n) => n.id === seleccionadoId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">
          Directorio de Nodos Comuna 13
        </h2>
        <p className="text-xs text-slate-400">
          {DIRECTORIO_33.length} puntos reales · Mostrando {filtrados.length}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIAS.map((cat) => {
          const totalCat =
            cat === 'Todos'
              ? DIRECTORIO_33.length
              : DIRECTORIO_33.filter((n) => n.categoria === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFiltro(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filtro === cat
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cat} ({totalCat})
            </button>
          );
        })}
      </div>

      {activo && (
        <div className="rounded-xl border border-amber-500/40 bg-slate-900/90 p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                #{activo.id} · {activo.categoria}
              </span>
              <h3 className="mt-1 text-lg font-bold text-white">
                {activo.nombre}
              </h3>
              <p className="text-xs text-slate-300">
                {activo.direccion} · {activo.barrio} · Horario: {activo.horario}
              </p>
              {activo.telefono && (
                <p className="mt-1 text-xs text-emerald-300">
                  Tel / WhatsApp: {activo.telefono}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href={activo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-medium text-white hover:bg-slate-700"
              >
                Ver en Maps
              </a>
              <span className="rounded-lg bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-300">
                Split 90% Aliado / 10% Portal
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtrados.map((nodo) => {
          const esSeleccionado = seleccionadoId === nodo.id;
          return (
            <button
              key={nodo.id}
              type="button"
              onClick={() => onSeleccionar?.(nodo)}
              className={`rounded-xl border p-4 text-left transition ${
                esSeleccionado
                  ? 'border-amber-400 bg-slate-900'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-amber-400">
                <span>#{nodo.id} · {nodo.categoria}</span>
                <span className="text-slate-400">{nodo.barrio}</span>
              </div>
              <p className="mt-1.5 font-semibold text-white">{nodo.nombre}</p>
              <p className="mt-1 text-xs text-slate-400">{nodo.direccion}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DirectorioNodos;
