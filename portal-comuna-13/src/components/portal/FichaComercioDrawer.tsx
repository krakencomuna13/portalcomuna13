'use client';
import { useEffect } from "react";

import dynamic from 'next/dynamic';
const InteriorPropiedad3D = dynamic(() => import('@/components/three/InteriorPropiedad3D'), { ssr: false });
import ModuloResenasVisitantes from '@/components/resenas/ModuloResenasVisitantes';
import React, { useMemo, useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '@/lib/firebase/config';
import { NodoComuna13 } from '@/data/directorio33';
import { getFichaEnriquecida } from '@/data/fichasComercios';

type TabFicha = 'catalogo' | 'reservar' | 'horarios' | 'resenas';

export default function FichaComercioDrawer({
  nodo,
  onClose,
}: {
  nodo: NodoComuna13 | null;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabFicha>('catalogo');
  const [interiorAbierto, setInteriorAbierto] = useState<boolean>(false);
  const [autoNfcOpened, setAutoNfcOpened] = useState<boolean>(false);
  useEffect(() => {
    if (!nodo || autoNfcOpened || typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('nfc') || sp.get('sala')) {
      setInteriorAbierto(true);
      setAutoNfcOpened(true);
    }
  }, [nodo, autoNfcOpened]);
  const [pasarelaPago, setPasarelaPago] = useState<'wompi' | 'paypal'>('wompi');
  const [procesandoItem3D, setProcesandoItem3D] = useState<boolean>(false);
  const [cantidades, setCantidades] = useState<Record<string, number>>({});
  const [fechaReserva, setFechaReserva] = useState<string>('2026-12-15');
  const [horaReserva, setHoraReserva] = useState<string>('11:00');
  const [personas, setPersonas] = useState<number>(2);
  const [experienciaId, setExperienciaId] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [procesando, setProcesando] = useState<boolean>(false);

  const ficha = useMemo(() => (nodo ? getFichaEnriquecida(nodo) : null), [nodo]);

  if (!nodo || !ficha) return null;

  const formatCOP = (v: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(v);

  const totalSeleccionado = ficha.items.reduce((acc, item) => {
    const qty = cantidades[item.id] || 0;
    return acc + item.precio * qty;
  }, 0);

  const netoAliado90 = Math.round(totalSeleccionado * 0.9);
  const comisionPortal10 = totalSeleccionado - netoAliado90;

  const telLimpio = (nodo.telefono || '3137306884').replace(/\D/g, '');
  const buildWhatsapp = (textoExtra: string) =>
    'https://wa.me/57' + telLimpio + '?text=' + encodeURIComponent(textoExtra);

  const handleConfirmarReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcesando(true);
    setFeedback('');
    const exp =
      ficha.items.find((i) => i.id === experienciaId) || ficha.items[0];
    const auth = getAuth();

    try {
      await addDoc(collection(db, 'reservas_experiencias'), {
        nodoId: nodo.id,
        comercioNombre: nodo.nombre,
        experiencia: exp?.nombre || 'Visita y experiencia local',
        fecha: fechaReserva,
        hora: horaReserva,
        personas,
        totalEstimado: (exp?.precio || 0) * personas,
        usuarioEmail: auth.currentUser?.email || 'visitante@portalcomuna13',
        estado: 'confirmada',
        creadoEn: new Date().toISOString(),
      });
      setFeedback(
        'Reserva registrada para ' + personas + ' persona(s) el ' + fechaReserva + ' a las ' + horaReserva + '.'
      );
    } catch {
      setFeedback(
        'Reserva lista para ' + personas + ' persona(s) (' + fechaReserva + ' · ' + horaReserva + '). Puedes confirmarla directo por WhatsApp.'
      );
    } finally {
      setProcesando(false);
    }
  };

  const handlePagoRapido = async () => {
    if (totalSeleccionado <= 0) return;
    setProcesando(true);
    setFeedback('');
    const auth = getAuth();
    try {
      await addDoc(collection(db, 'transacciones'), {
        nodoId: nodo.id,
        comercioNombre: nodo.nombre,
        subtotal: totalSeleccionado,
        netoComercio90: netoAliado90,
        comisionPlataforma10: comisionPortal10,
        turistaEmail: auth.currentUser?.email || 'visitante@portalcomuna13',
        metodo: 'QR / Billetera Digital C13',
        estado: 'pagado',
        fecha: new Date().toISOString(),
      });
      setFeedback(
        'Pago digital registrado por ' + formatCOP(totalSeleccionado) + ' (Liquidación automática 90% comercio / 10% portal).'
      );
      setCantidades({});
    } catch {
      setFeedback(
        'Orden lista por ' + formatCOP(totalSeleccionado) + '. Continúa por WhatsApp para finalizar el pago con el local.'
      );
    } finally {
      setProcesando(false);
    }
  };

  const estadoBadge =
    ficha.estadoVivo === 'conectado'
      ? {
          label: 'Conectado en vivo',
          dot: 'bg-emerald-400 animate-pulse',
          cls: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
        }
      : ficha.estadoVivo === 'ausente'
        ? {
            label: 'Ausente',
            dot: 'bg-amber-400',
            cls: 'border-amber-500/40 bg-amber-950/50 text-amber-300',
          }
        : {
            label: 'Desconectado',
            dot: 'bg-slate-500',
            cls: 'border-slate-700 bg-slate-900 text-slate-400',
          };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <aside className="flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-950 text-slate-100 shadow-2xl">
        <div className="border-b border-slate-800 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                  #{nodo.id} · {nodo.categoria}
                </span>
                <span
                  className={
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ' +
                    estadoBadge.cls
                  }
                >
                  <span className={'h-2 w-2 rounded-full ' + estadoBadge.dot} />
                  {estadoBadge.label}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-white">
                {nodo.nombre}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {nodo.direccion} · {nodo.barrio} · {ficha.calificacion} ({ficha.resenas} reseñas)
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
            >
              Cerrar X
            </button>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'catalogo', label: 'Menú' },
                { id: 'reservar', label: 'Reservar' },
                { id: 'horarios', label: 'Horarios' },
                { id: 'resenas', label: 'Reseñas \u2605' },
              ] as Array<{ id: TabFicha; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFeedback('');
                }}
                className={
                  'rounded-lg py-2 text-[11px] font-bold transition ' +
                  (tab === t.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800')
                }
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {feedback && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs font-semibold text-emerald-300">
              {feedback}
            </div>
          )}

          {tab === 'catalogo' && (
            <div className="space-y-3">
              {ficha.items.map((item) => {
                const qty = cantidades[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-amber-400">
                          {item.tipo} · {item.duracionOFormato}
                        </span>
                        <h3 className="mt-0.5 text-sm font-bold text-white">
                          {item.nombre}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.descripcion}
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-400">
                        {item.precio > 0 ? formatCOP(item.precio) : 'Gratuito'}
                      </span>
                    </div>

                    {item.precio > 0 && (
                      <div className="mt-3 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCantidades((prev) => ({
                              ...prev,
                              [item.id]: Math.max(0, (prev[item.id] || 0) - 1),
                            }))
                          }
                          className="h-7 w-7 rounded-lg border border-slate-700 bg-slate-950 text-xs font-bold text-white"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCantidades((prev) => ({
                              ...prev,
                              [item.id]: (prev[item.id] || 0) + 1,
                            }))
                          }
                          className="h-7 w-7 rounded-lg bg-amber-500 text-xs font-bold text-slate-950"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {totalSeleccionado > 0 && (
                <div className="rounded-xl border border-amber-500/40 bg-slate-900 p-4 text-xs">
                  <div className="flex items-center justify-between text-sm font-bold text-white">
                    <span>Total a pagar</span>
                    <span className="text-emerald-400">
                      {formatCOP(totalSeleccionado)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Dispersión transparente: {formatCOP(netoAliado90)} (90% comercio) ·{' '}
                    {formatCOP(comisionPortal10)} (10% ecosistema C13)
                  </p>
                  <button
                    type="button"
                    disabled={procesando}
                    onClick={handlePagoRapido}
                    className="mt-3 w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                  >
                    {procesando
                      ? 'Procesando...'
                      : 'Pagar en Línea / QR Ahora'}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'reservar' && (
            <form
              onSubmit={handleConfirmarReserva}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-300">
                  Experiencia o Servicio a Reservar
                </label>
                <select
                  value={experienciaId || ficha.items[0]?.id || ''}
                  onChange={(e) => setExperienciaId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  {ficha.items.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.nombre} ({it.precio > 0 ? formatCOP(it.precio) : 'Sin costo'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={fechaReserva}
                    onChange={(e) => setFechaReserva(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300">
                    Hora
                  </label>
                  <input
                    type="time"
                    value={horaReserva}
                    onChange={(e) => setHoraReserva(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">
                  Número de Personas
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={personas}
                  onChange={(e) => setPersonas(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={procesando}
                className="w-full rounded-xl bg-amber-500 py-2.5 font-extrabold text-slate-950 hover:bg-amber-400"
              >
                {procesando ? 'Confirmando...' : 'Confirmar Reserva en Portal'}
              </button>
            </form>
          )}

          {tab === 'horarios' && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-slate-400">Horario oficial hoy</span>
                <span className="font-bold text-emerald-400">{nodo.horario}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-slate-400">Tiempo promedio de respuesta</span>
                <span className="font-bold text-white">{ficha.tiempoRespuesta}</span>
              </div>
              <div className="flex items-center justify-between pb-1">
                <span className="text-slate-400">Sector / Coordenadas 3D</span>
                <span className="font-semibold text-slate-200">{nodo.barrio}</span>
              </div>
              <a
                href={nodo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 text-center font-bold text-white hover:bg-slate-800"
              >
                Abrir Ruta en Google Maps
              </a>
            </div>
          )}

          {tab === 'resenas' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
              <ModuloResenasVisitantes nodoIdInicial={nodo.id} tituloSeccion={`Opiniones Verificadas · ${nodo.nombre}`} />
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 bg-slate-950 p-4">
          <div className="flex gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInteriorAbierto(true)}
                className="rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-amber-500/30"
              >
                Entrar al Local 3D
              </button>
              <button
                type="button"
                onClick={() => setPasarelaPago('wompi')}
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold ${pasarelaPago === 'wompi' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-slate-900 text-slate-400'}`}
              >
                Wompi COP
              </button>
              <button
                type="button"
                onClick={() => setPasarelaPago('paypal')}
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold ${pasarelaPago === 'paypal' ? 'border-sky-400 bg-sky-500/20 text-sky-300' : 'border-slate-700 bg-slate-900 text-slate-400'}`}
              >
                PayPal USD
              </button>
            </div>
            <a
              href={buildWhatsapp(
                'Hola ' + nodo.nombre + ', te contacto desde Portal Comuna 13. Quisiera reservar o consultar tu catálogo de ' + nodo.categoria + '.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-xl bg-emerald-500 py-3 text-center text-xs font-extrabold text-slate-950 shadow hover:bg-emerald-400"
            >
              Conectar por WhatsApp Directo
            </a>
            {nodo.telefono && (
              <a
                href={'tel:+57' + telLimpio}
                className="rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-4 py-3 text-xs font-bold text-cyan-200 hover:bg-cyan-900/50"
              >
                Llamar
              </a>
            )}
          </div>
        </div>
      </aside>
      {interiorAbierto && nodo && (
        <InteriorPropiedad3D
          nodoId={nodo.id}
          comercioNombre={nodo.nombre}
          onCerrar={() => setInteriorAbierto(false)}
          onComprarItem={async (titulo, montoCop) => {
            if (procesandoItem3D) return;
            setProcesandoItem3D(true);
            try {
              const res = await fetch('/api/pagos/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  nodoId: nodo.id,
                  comercioNombre: nodo.nombre,
                  experiencia: titulo,
                  subtotalCop: montoCop,
                  pasarela: pasarelaPago,
                }),
              });
              const data = await res.json();
              if (data?.checkoutUrl) {
                window.location.href = data.checkoutUrl;
                return;
              }
              alert(data?.error || `Pedido registrado: ${titulo} (${montoCop.toLocaleString('es-CO')} COP)`);
            } catch {
              alert(`No se pudo conectar con ${pasarelaPago.toUpperCase()} en este momento.`);
            } finally {
              setProcesandoItem3D(false);
              setInteriorAbierto(false);
            }
          }}
        />
      )}
    </div>
  );
}
