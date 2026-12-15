'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, User } from 'firebase/auth';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';
import PanelLedCanal247 from '@/components/multimedia/PanelLedCanal247';
import ModuloResenasVisitantes from '@/components/resenas/ModuloResenasVisitantes';
import { calcularNivel, RANGOS_COMERCIO, useEcosistemaRealComuna13 } from '@/data/gamificacionComuna13';

interface ItemProductoAliado { id: string; nombre: string; precioCop: number; stock: number; }

export default function AliadosDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [nodoAliadoId, setNodoAliadoId] = useState<number>(1);
  const [alerta, setAlerta] = useState('');
  const [catalogo, setCatalogo] = useState<ItemProductoAliado[]>([
    { id: 'prod-1', nombre: 'Tour Guiado Arte Urbano + Historia Viva', precioCop: 65000, stock: 25 },
    { id: 'prod-2', nombre: 'Combo Gastronomico Mirador 360', precioCop: 48000, stock: 40 },
    { id: 'prod-3', nombre: 'Souvenir Coleccion Neon Comuna 13', precioCop: 35000, stock: 60 },
  ]);
  const [nuevoProdNombre, setNuevoProdNombre] = useState('');
  const [nuevoProdPrecio, setNuevoProdPrecio] = useState(50000);
  const [nuevoProdStock, setNuevoProdStock] = useState(20);

  const { operaciones, comerciosGam, ajustarPuntosComercio, cambiarEstadoReserva } = useEcosistemaRealComuna13();

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { router.replace('/acceso?redirect=/aliados/dashboard'); return; }
      setUser(u);
      setCargando(false);
    });
    return () => unsub();
  }, [router]);

  const avisar = (msg: string) => { setAlerta(msg); setTimeout(() => setAlerta(''), 3200); };
  const handleLogout = async () => { await signOut(getAuth()); try { localStorage.removeItem('pc13_rol'); } catch {} router.replace('/acceso'); };

  const comercioActual = useMemo(() => comerciosGam.find((c) => c.nodoId === nodoAliadoId) || comerciosGam[0], [comerciosGam, nodoAliadoId]);
  const rangoComercio = useMemo(() => calcularNivel(comercioActual?.puntosReputacion || 0, RANGOS_COMERCIO), [comercioActual]);
  const reservasComercio = useMemo(() => operaciones.filter((op) => op.nodoId === nodoAliadoId), [operaciones, nodoAliadoId]);
  const ingresosNetos90 = useMemo(() => reservasComercio.filter((r) => r.estado === 'completada').reduce((acc, r) => acc + r.netoComercioCop, 0), [reservasComercio]);

  const handleAgregarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoProdNombre.trim()) return;
    setCatalogo((prev) => [{ id: 'prod-' + Date.now(), nombre: nuevoProdNombre.trim(), precioCop: Number(nuevoProdPrecio) || 0, stock: Number(nuevoProdStock) || 1 }, ...prev]);
    ajustarPuntosComercio(nodoAliadoId, 120);
    setNuevoProdNombre('');
    avisar('Producto publicado en tu vitrina (+120 pts de reputacion)');
  };

  const eliminarItem = (id: string) => { setCatalogo((prev) => prev.filter((item) => item.id !== id)); avisar('Producto retirado del catalogo'); };
  const formatCOP = (val: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  if (cargando) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-cyan-400">Cargando Centro de Operaciones Comercio Aliado...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-cyan-500 px-2 py-0.5 text-xs font-extrabold text-slate-950">COMERCIO ALIADO</span>
              <span className={'rounded-full border px-3 py-0.5 text-xs font-black ' + rangoComercio.actual.badgeColor}>NIVEL {rangoComercio.actual.nivel}: {rangoComercio.actual.titulo.toUpperCase()}</span>
            </div>
            <h1 className="mt-1.5 text-xl font-bold text-white">Centro de Ventas, Reservas y Posicionamiento Mundial</h1>
            <p className="text-xs text-slate-400">Operador: {user?.displayName || user?.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {alerta && <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">{alerta}</span>}
            <select value={nodoAliadoId} onChange={(e) => setNodoAliadoId(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-cyan-300">
              {DIRECTORIO_33.map((n) => (<option key={n.id} value={n.id}>Nodo #{n.id} - {n.nombre}</option>))}
            </select>
            <Link href="/" className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800">Mapa 3D</Link>
            <button type="button" onClick={handleLogout} className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500">Salir</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <section className="rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/40 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Escalafon Comercial Comuna 13</span>
              <h2 className="mt-1 text-2xl font-black text-white">{rangoComercio.actual.titulo} <span className="text-sm font-bold text-amber-300">({(comercioActual?.puntosReputacion || 0).toLocaleString('es-CO')} pts)</span></h2>
              <p className="mt-1 text-xs text-slate-300">{rangoComercio.actual.beneficio}</p>
            </div>
            <div className="text-right">
              {rangoComercio.siguiente ? (
                <><p className="text-xs text-slate-400">Siguiente hito: <strong className="text-amber-300">{rangoComercio.siguiente.titulo}</strong></p><p className="text-xs font-bold text-white">Faltan {(rangoComercio.siguiente.minPuntos - (comercioActual?.puntosReputacion || 0)).toLocaleString('es-CO')} pts</p></>
              ) : (<span className="rounded-xl border border-amber-400 bg-amber-500/20 px-3 py-1.5 text-xs font-black text-amber-300">EMINENCIA MUNDIAL CERTIFICADA</span>)}
            </div>
          </div>
          <div className="mt-4">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800"><div style={{ width: rangoComercio.progreso + '%' }} className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 transition-all duration-500" /></div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {RANGOS_COMERCIO.map((r) => (
                <div key={r.nivel} className={'rounded-lg border p-2 text-[11px] ' + ((comercioActual?.puntosReputacion || 0) >= r.minPuntos ? 'border-cyan-400/50 bg-cyan-500/10 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-500')}>
                  <span className="block font-extrabold">Nv.{r.nivel} - {r.minPuntos} pts</span>
                  <span className="line-clamp-1 font-semibold">{r.titulo}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-emerald-400">Ingresos Netos (90%)</span><p className="mt-1.5 text-xl font-extrabold text-white">{formatCOP((comercioActual?.ventasCerradasCop || 0) * 0.9 + ingresosNetos90)}</p><p className="mt-1 text-xs text-slate-400">Liquidacion directa al comercio</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-cyan-400">Reservas en Cola</span><p className="mt-1.5 text-xl font-extrabold text-white">{reservasComercio.length}</p><p className="mt-1 text-xs text-slate-400">+350 pts por cada cierre completado</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-amber-400">Check-ins Turistas</span><p className="mt-1.5 text-xl font-extrabold text-white">{comercioActual?.visitasCheckin || 0}</p><p className="mt-1 text-xs text-slate-400">Trafico verificado por QR</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-fuchsia-400">Productos Activos</span><p className="mt-1.5 text-xl font-extrabold text-white">{catalogo.length}</p><p className="mt-1 text-xs text-slate-400">Visibles en Ficha 3D</p></div>
        </section>
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-base font-bold text-white">Operaciones y Reservas Entrantes ({reservasComercio.length})</h2>
          <div className="mt-4 space-y-3">
            {reservasComercio.length === 0 ? (<p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">No hay reservas pendientes para este nodo todavia.</p>) : reservasComercio.map((op) => (
              <div key={op.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div>
                  <div className="flex items-center gap-2"><span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-300">{op.codigo}</span><span className="text-sm font-bold text-white">{op.turistaNombre}</span></div>
                  <p className="mt-1 text-xs text-slate-300">{op.experiencia} - Fecha: {op.fecha} - {op.personas} personas</p>
                  <p className="mt-1 text-xs text-emerald-400">Total: {formatCOP(op.valorTotalCop)} - <strong>Tu Neto (90%): {formatCOP(op.netoComercioCop)}</strong></p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {op.estado === 'pendiente' && (<button type="button" onClick={() => { cambiarEstadoReserva(op.id, 'confirmada'); avisar('Reserva ' + op.codigo + ' confirmada'); }} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400">Confirmar Cupo</button>)}
                  {op.estado !== 'completada' && (<button type="button" onClick={() => { cambiarEstadoReserva(op.id, 'completada'); avisar('Venta ' + op.codigo + ' liquidada! +350 pts hacia Eminencia Mundial'); }} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400">Completar y Liquidar (+350 pts)</button>)}
                  <span className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-bold uppercase text-amber-300">{op.estado}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAgregarProducto} className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-xs lg:col-span-5">
            <h2 className="text-sm font-bold text-cyan-400">Agregar Producto o Servicio (+120 pts)</h2>
            <div><label className="text-slate-400">Nombre del Producto / Tour</label><input type="text" required value={nuevoProdNombre} onChange={(e) => setNuevoProdNombre(e.target.value)} placeholder="Ej. Degustacion Cafe Especial" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-slate-400">Precio (COP)</label><input type="number" value={nuevoProdPrecio} onChange={(e) => setNuevoProdPrecio(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">Stock / Cupos</label><input type="number" value={nuevoProdStock} onChange={(e) => setNuevoProdStock(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            </div>
            <button type="submit" className="w-full rounded-lg bg-cyan-500 py-2 font-bold text-slate-950 hover:bg-cyan-400">Publicar en Vitrina 3D</button>
          </form>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
            <h2 className="text-sm font-bold text-white">Catalogo Activo en Ficha Digital</h2>
            <div className="mt-3 space-y-2.5">
              {catalogo.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div><p className="text-xs font-bold text-white">{item.nombre}</p><p className="text-[11px] text-slate-400">{formatCOP(item.precioCop)} - Stock: {item.stock}</p></div>
                  <button type="button" onClick={() => eliminarItem(item.id)} className="rounded-lg border border-rose-500/40 px-3 py-1 text-xs text-rose-300 hover:bg-rose-950/40">Quitar</button>
                </div>
              ))}
            </div>
          </div>
        </section>
        <ModuloResenasVisitantes nodoIdInicial={nodoAliadoId} tituloSeccion="Reputacion y Resenas de Visitantes en tu Comercio" />
        <PanelLedCanal247 />
      </main>
    </div>
  );
}
