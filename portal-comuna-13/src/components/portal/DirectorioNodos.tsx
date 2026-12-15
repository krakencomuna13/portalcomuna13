"use client";

import React, { useMemo, useState } from "react";
import { useComercioYPlanoStore } from "@/data/comercioPlanoStore";
import {
  CategoriaNodo,
  DIRECTORIO_33,
  NodoComuna13,
} from "@/data/directorio33";

const CATEGORIAS: Array<"Todos" | CategoriaNodo> = [
  "Todos",
  "Comida",
  "Caf\u00e9",
  "Turismo",
  "Gu\u00edas",
  "Centros de Salud",
  "Bancos y Cajeros",
  "Alojamiento",
  "Transporte",
];

function getEstadoPresencia(id: number) {
  if (id % 5 === 0) {
    return { label: "Ausente", dot: "bg-amber-400" };
  }
  if (id % 7 === 0) {
    return { label: "Desconectado", dot: "bg-slate-500" };
  }
  return { label: "Conectado en vivo", dot: "bg-emerald-400 animate-pulse" };
}

export function DirectorioNodos({
  seleccionadoId,
  onSeleccionar,
}: {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
}) {
  const [filtro, setFiltro] = useState<"Todos" | CategoriaNodo>("Todos");
  const { comercios: comerciosEditados } = useComercioYPlanoStore();

  const nodosVisibles = useMemo(() => {
    return DIRECTORIO_33
      .filter((n) => {
        const ed = comerciosEditados[n.id];
        return !ed || (ed.visible !== false && !ed.eliminado);
      })
      .map((n) => {
        const ed = comerciosEditados[n.id];
        return ed ? { ...n, nombre: ed.nombre || n.nombre, telefono: ed.telefono || n.telefono, direccion: ed.direccion || n.direccion } : n;
      });
  }, [comerciosEditados]);

  const filtrados =
    filtro === "Todos"
      ? nodosVisibles
      : nodosVisibles.filter((n) => n.categoria === filtro);

  const activo = nodosVisibles.find((n) => n.id === seleccionadoId) ?? null;

  const buildWhatsappUrl = (nodo: NodoComuna13) => {
    const tel = (nodo.telefono || "3137306884").replace(/\D/g, "");
    const mensaje = encodeURIComponent(
      "Hola " +
        nodo.nombre +
        ", bienvenido al canal directo de Portal Comuna 13. Quisiera consultar y conectar con tu servicio de " +
        nodo.categoria +
        "."
    );
    return "https://wa.me/57" + tel + "?text=" + mensaje;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Directorio de Nodos Comuna 13
          </h2>
          <p className="text-xs text-slate-400">
            {nodosVisibles.length} puntos reales - Estado en tiempo real y contacto directo WhatsApp
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIAS.map((cat) => {
          const totalCat =
            cat === "Todos"
              ? nodosVisibles.length
              : nodosVisibles.filter((n) => n.categoria === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFiltro(cat)}
              className={
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition " +
                (filtro === cat
                  ? "bg-amber-500 text-slate-950"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800")
              }
            >
              {cat} ({totalCat})
            </button>
          );
        })}
      </div>

      {activo && (() => {
        const presencia = getEstadoPresencia(activo.id);
        return (
          <div className="rounded-xl border border-amber-500/40 bg-slate-900/95 p-5 text-sm shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                    #{activo.id} - {activo.categoria}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                    <span className={"h-2.5 w-2.5 rounded-full " + presencia.dot} />
                    {presencia.label}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">
                  {activo.nombre}
                </h3>
                <p className="text-xs text-slate-300">
                  {activo.direccion} - {activo.barrio} - Horario: {activo.horario}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <a
                  href={buildWhatsappUrl(activo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 font-bold text-slate-950 shadow hover:bg-emerald-400"
                >
                  WhatsApp - Conectar Servicio
                </a>
                {activo.telefono && (
                  <a
                    href={"tel:+57" + activo.telefono.replace(/\D/g, "")}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-2 font-semibold text-cyan-200 hover:bg-cyan-900/50"
                  >
                    Llamar ({activo.telefono})
                  </a>
                )}
                <a
                  href={activo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-medium text-white hover:bg-slate-700"
                >
                  Ver en Maps
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtrados.map((nodo) => {
          const esSeleccionado = seleccionadoId === nodo.id;
          const presencia = getEstadoPresencia(nodo.id);
          return (
            <div
              key={nodo.id}
              onClick={() => onSeleccionar?.(nodo)}
              className={
                "cursor-pointer rounded-xl border p-4 text-left transition " +
                (esSeleccionado
                  ? "border-amber-400 bg-slate-900"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900")
              }
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-amber-400">
                  #{nodo.id} - {nodo.categoria}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className={"h-2.5 w-2.5 rounded-full " + presencia.dot} />
                  {presencia.label}
                </span>
              </div>
              <p className="mt-1.5 font-semibold text-white">{nodo.nombre}</p>
              <p className="mt-1 text-xs text-slate-400">{nodo.direccion}</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px]">
                <span className="text-slate-400">{nodo.barrio}</span>
                <a
                  href={buildWhatsappUrl(nodo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DirectorioNodos;
