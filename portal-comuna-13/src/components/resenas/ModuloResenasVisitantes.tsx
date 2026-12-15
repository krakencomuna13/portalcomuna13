'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';
import {
  calcularResumenCalificacion,
  cargarResenasVisitantes,
  guardarResenasVisitantes,
  ResenaVisitante,
} from '@/data/resenasVisitantes';

const ASPECTOS_RAPIDOS = [
  'Atención & Servicio',
  'Arte Urbano & Vista',
  'Gastronomía Local',
  'Acceso & Seguridad',
];

export default function ModuloResenasVisitantes({
  nodoIdInicial,
  tituloSeccion = 'Calificaciones y Reseñas de Visitantes',
}: {
  nodoIdInicial?: number;
  tituloSeccion?: string;
}) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [verificandoAuth, setVerificandoAuth] = useState(true);
  const [resenas, setResenas] = useState<ResenaVisitante[]>([]);
  const [nodoSeleccionadoId, setNodoSeleccionadoId] = useState<number>(
    nodoIdInicial || DIRECTORIO_33[0]?.id || 1
  );
  const [estrellas, setEstrellas] = useState<number>(5);
  const [aspecto, setAspecto] = useState<string>(ASPECTOS_RAPIDOS[0]);
  const [comentario, setComentario] = useState<string>('');
  const [filtroEstrellas, setFiltroEstrellas] = useState<number | 'todas'>('todas');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mensajeEstado, setMensajeEstado] = useState<string>('');

  useEffect(() => {
    setResenas(cargarResenasVisitantes());
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUsuario(u);
      setVerificandoAuth(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (nodoIdInicial) {
      setNodoSeleccionadoId(nodoIdInicial);
    }
  }, [nodoIdInicial]);

  const nodoActual = useMemo(
    () => DIRECTORIO_33.find((n) => n.id === nodoSeleccionadoId) || DIRECTORIO_33[0],
    [nodoSeleccionadoId]
  );

  const resenasDelNodo = useMemo(() => {
    const base = resenas.filter((r) => r.nodoId === nodoSeleccionadoId);
    if (filtroEstrellas === 'todas') return base;
    if (filtroEstrellas === 3) return base.filter((r) => r.estrellas <= 3);
    return base.filter((r) => r.estrellas === filtroEstrellas);
  }, [resenas, nodoSeleccionadoId, filtroEstrellas]);

  const resumenNodo = useMemo(
    () => calcularResumenCalificacion(resenas.filter((r) => r.nodoId === nodoSeleccionadoId)),
    [resenas, nodoSeleccionadoId]
  );

  const persistir = (nuevaLista: ResenaVisitante[]) => {
    setResenas(nuevaLista);
    guardarResenasVisitantes(nuevaLista);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeEstado('');
    if (!usuario) {
      setMensajeEstado('Debes iniciar sesión como visitante para publicar una calificación.');
      return;
    }
    const textoLimpio = comentario.trim();
    if (!textoLimpio) {
      setMensajeEstado('Escribe un breve comentario sobre tu experiencia en este comercio o nodo.');
      return;
    }

    const nombreAutor =
      usuario.displayName?.trim() ||
      (usuario.email ? usuario.email.split('@')[0] : 'Visitante Verificado');

    if (editandoId) {
      const actualizada = resenas.map((item) =>
        item.id === editandoId && item.autorUid === usuario.uid
          ? {
              ...item,
              estrellas,
              aspectoDestacado: aspecto,
              comentario: textoLimpio,
              creadoEn: new Date().toISOString(),
            }
          : item
      );
      persistir(actualizada);
      setEditandoId(null);
      setComentario('');
      setMensajeEstado('Tu reseña fue actualizada correctamente.');
      return;
    }

    const nueva: ResenaVisitante = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nodoId: nodoSeleccionadoId,
      nodoNombre: nodoActual?.nombre || `Nodo #${nodoSeleccionadoId}`,
      autorUid: usuario.uid,
      autorNombre: nombreAutor,
      autorEmail: usuario.email || undefined,
      estrellas,
      aspectoDestacado: aspecto,
      comentario: textoLimpio,
      creadoEn: new Date().toISOString(),
    };

    persistir([nueva, ...resenas]);
    setComentario('');
    setEstrellas(5);
    setMensajeEstado('¡Gracias! Tu calificación verificada ya está visible.');
  };

  const handleEliminar = (id: string) => {
    if (!usuario) return;
    const filtrada = resenas.filter((r) => !(r.id === id && r.autorUid === usuario.uid));
    persistir(filtrada);
    if (editandoId === id) {
      setEditandoId(null);
      setComentario('');
    }
    setMensajeEstado('Reseña eliminada.');
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-slate-100 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="rounded bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
            EXPERIENCIA DE VISITANTES VERIFICADOS
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-white">{tituloSeccion}</h2>
          <p className="text-xs text-slate-400">
            Califica de 1 a 5 estrellas y comparte tu experiencia en comercios y nodos turísticos.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-slate-950 px-4 py-2.5">
          <div className="text-right">
            <div className="text-xl font-black text-amber-400">
              {resumenNodo.total > 0 ? `${resumenNodo.promedio} ★` : 'Sin notas'}
            </div>
            <div className="text-[11px] text-slate-400">
              {resumenNodo.total} {resumenNodo.total === 1 ? 'reseña' : 'reseñas'}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-w-[220px] flex-1 flex-col text-xs font-semibold text-slate-300">
          Comercio o Nodo Turístico
          <select
            value={nodoSeleccionadoId}
            onChange={(e) => setNodoSeleccionadoId(Number(e.target.value))}
            className="mt-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            {DIRECTORIO_33.map((nodo) => (
              <option key={nodo.id} value={nodo.id}>
                #{nodo.id} · {nodo.nombre} ({nodo.categoria})
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-1.5 pt-4">
          {(['todas', 5, 4, 3] as const).map((f) => {
            const activo = filtroEstrellas === f;
            return (
              <button
                key={String(f)}
                type="button"
                onClick={() => setFiltroEstrellas(f)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  activo
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                }`}
              >
                {f === 'todas' ? 'Todas' : f === 3 ? '3★ o menos' : `${f} ★`}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
        {verificandoAuth ? (
          <p className="text-xs text-slate-400">Verificando sesión de visitante...</p>
        ) : !usuario ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-amber-300">
                Inicia sesión para calificar y dejar una reseña
              </p>
              <p className="text-xs text-slate-400">
                Solo los visitantes con cuenta iniciada pueden publicar calificaciones verificadas.
              </p>
            </div>
            <Link
              href="/acceso?redirect=/turista/panel"
              className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
            >
              Iniciar Sesión de Visitante
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-400">
                ✓ Visitante logueado: {usuario.displayName || usuario.email}
              </span>
              <div
                className="flex items-center gap-1"
                role="group"
                aria-label="Calificación de 1 a 5 estrellas"
              >
                {[1, 2, 3, 4, 5].map((valor) => (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => setEstrellas(valor)}
                    aria-label={`${valor} estrellas`}
                    className={`rounded-md px-2 py-1 text-base transition ${
                      valor <= estrellas
                        ? 'scale-105 text-amber-400'
                        : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-1.5 text-xs font-bold text-amber-300">{estrellas} / 5</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ASPECTOS_RAPIDOS.map((asp) => (
                <button
                  key={asp}
                  type="button"
                  onClick={() => setAspecto(asp)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    aspecto === asp
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  {asp}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder={`Cuéntanos tu experiencia en ${nodoActual?.nombre || 'este lugar'}...`}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-cyan-300">{mensajeEstado}</span>
              <div className="flex items-center gap-2">
                {editandoId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoId(null);
                      setComentario('');
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-lg bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  {editandoId ? 'Guardar Cambios' : 'Publicar Calificación'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      <div className="mt-4 space-y-2.5">
        {resenasDelNodo.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
            Aún no hay reseñas con este filtro para {nodoActual?.nombre}. ¡Sé el primero en calificar!
          </div>
        ) : (
          resenasDelNodo.map((rev) => {
            const esPropia = Boolean(usuario && rev.autorUid === usuario.uid);
            return (
              <article
                key={rev.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{rev.autorNombre}</span>
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Visitante Verificado
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
                      {rev.aspectoDestacado}
                    </span>
                  </div>
                  <span className="font-bold text-amber-400">
                    {'★'.repeat(rev.estrellas)}
                    <span className="text-slate-700">{'★'.repeat(5 - rev.estrellas)}</span>
                  </span>
                </div>

                <p className="mt-2 leading-relaxed text-slate-300">{rev.comentario}</p>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{new Date(rev.creadoEn).toLocaleDateString('es-CO')}</span>
                  {esPropia && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditandoId(rev.id);
                          setEstrellas(rev.estrellas);
                          setAspecto(rev.aspectoDestacado);
                          setComentario(rev.comentario);
                        }}
                        className="font-semibold text-cyan-400 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEliminar(rev.id)}
                        className="font-semibold text-rose-400 hover:underline"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
