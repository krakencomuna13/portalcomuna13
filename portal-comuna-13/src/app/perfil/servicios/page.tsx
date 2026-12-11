'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useGobernanzaCiudadela } from '@/data/gobernanzaCiudadela';
import { useParcelas3D } from '@/data/parcelas3D';

export default function PerfilServiciosAfiliadoPage() {
  const { parcelas } = useParcelas3D();
  const { estado, actualizarPerfil } = useGobernanzaCiudadela();
  const [parcelaId, setParcelaId] = useState<string>('P-01');
  const [solicitudMsg, setSolicitudMsg] = useState<string>('');

  const perfil = useMemo(
    () =>
      estado.perfiles.find((p) => p.parcelaId === parcelaId) ??
      estado.perfiles[0] ??
      null,
    [estado.perfiles, parcelaId]
  );

  const parcela = useMemo(
    () => parcelas.find((p) => p.id === perfil?.parcelaId) ?? null,
    [parcelas, perfil]
  );

  const membresia = useMemo(
    () => estado.membresias.find((m) => m.id === perfil?.membresiaId) ?? null,
    [estado.membresias, perfil]
  );

  const formatCOP = (v: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(v);

  const solicitarServicio = (nombreServicio: string) => {
    if (!perfil) return;
    actualizarPerfil(perfil.parcelaId, (prev) => ({
      ...prev,
      notasSuperadmin: `Solicitud del afiliado: activar "${nombreServicio}".`,
    }));
    setSolicitudMsg(`Solicitud enviada al Superadmin para activar: ${nombreServicio}`);
    setTimeout(() => setSolicitudMsg(''), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
              PORTAL DEL AFILIADO · CIUDADELA COMUNA 13
            </span>
            <h1 className="mt-1 text-lg font-bold text-white">
              Mi Perfil de Propiedad, Membresía y Servicios Provisionados
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={parcelaId}
              onChange={(e) => setParcelaId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-cyan-300"
            >
              {parcelas.map((p) => (
                <option key={p.id} value={p.id}>
                  Ver Perfil {p.id} · {p.nombreLote}
                </option>
              ))}
            </select>
            <Link
              href="/admin/ciudadela"
              className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
            >
              Ir a Superadmin Ciudadela
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950"
            >
              Inicio
            </Link>
          </div>
        </div>
      </header>

      {perfil && (
        <main className="mx-auto max-w-6xl space-y-6 p-6">
          {solicitudMsg && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-300">
              {solicitudMsg}
            </div>
          )}

          {/* Resumen de Perfil y Membresía */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="rounded bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                  Lote {perfil.parcelaId} · {parcela?.sector}
                </span>
                <span
                  className={`rounded px-2.5 py-0.5 text-xs font-bold uppercase ${
                    perfil.estadoCuenta === 'al_dia'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : perfil.estadoCuenta === 'cortesia'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  Cuenta: {perfil.estadoCuenta.replace('_', ' ')}
                </span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-white">{perfil.titularNombre}</h2>
              <p className="mt-1 text-xs text-slate-400">
                Identificación: {perfil.documentoONit} · Contacto: {perfil.telefono}
              </p>
              <p className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300">
                <strong className="text-amber-300">Nota de Administración:</strong>{' '}
                {perfil.notasSuperadmin}
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-5">
              <span className="text-xs font-bold uppercase text-amber-400">
                Membresía Activa
              </span>
              <h3 className="mt-1 text-base font-bold text-white">
                {membresia?.nombre || 'Plan Estándar'}
              </h3>
              <p className="mt-2 text-2xl font-extrabold text-amber-300">
                {membresia ? formatCOP(membresia.precioMensual) : '$0'}
                <span className="text-xs font-normal text-slate-400"> / mes</span>
              </p>
              <ul className="mt-3 space-y-1 text-xs text-slate-300">
                {membresia?.incluye.map((b, i) => (
                  <li key={i}>✓ {b}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Estado de Servicios Públicos suministrados */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-bold text-emerald-400">
              Suministros Públicos y Conectividad Provisionados
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {estado.infraestructura.map((srv) => {
                const st = perfil.serviciosPublicos[srv.id];
                return (
                  <div
                    key={srv.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        st === 'activo'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : st === 'pendiente'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {st}
                    </span>
                    <p className="mt-2 text-xs font-bold text-white">{srv.nombre}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {srv.id === 'internet'
                        ? `${perfil.velocidadInternetMbps} Mbps`
                        : srv.id === 'cable_tv'
                          ? perfil.planCable
                          : srv.id === 'basuras'
                            ? perfil.frecuenciaBasuras
                            : srv.proveedor}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Catálogo disponible para solicitar */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-bold text-cyan-300">
              Catálogo de Servicios de la Ciudadela
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {estado.catalogoExtras.map((extra) => {
                const activo = perfil.catalogoContratadoIds.includes(extra.id);
                return (
                  <div
                    key={extra.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase text-cyan-400">
                        {extra.categoria}
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-white">{extra.nombre}</h4>
                      <p className="mt-1 text-xs text-slate-400">{extra.descripcion}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                      <span className="text-xs font-bold text-amber-300">
                        {formatCOP(extra.precioMensual)}/mes
                      </span>
                      {activo ? (
                        <span className="rounded bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                          Activo en tu perfil
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => solicitarServicio(extra.nombre)}
                          className="rounded bg-cyan-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-cyan-400"
                        >
                          Solicitar al Superadmin
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
