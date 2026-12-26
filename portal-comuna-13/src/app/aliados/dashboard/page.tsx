'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, updateProfile, User } from 'firebase/auth';
import { addDoc, collection, doc, getDoc, getFirestore, serverTimestamp } from 'firebase/firestore';
import { SUPERADMIN_EMAIL } from '@/components/auth/SuperadminGuard';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';
import PanelLedCanal247 from '@/components/multimedia/PanelLedCanal247';
import PanelAprobacionesComercio from '@/components/admin/PanelAprobacionesComercio';
import ModuloResenasVisitantes from '@/components/resenas/ModuloResenasVisitantes';
import EstudioPlanoPropiedad from '@/components/planos/EstudioPlanoPropiedad';
import SuiteContableYComercial from '@/components/comercio/SuiteContableYComercial';
import { calcularNivel, RANGOS_COMERCIO, useEcosistemaRealComuna13 } from '@/data/gamificacionComuna13';
import { FacturaPos, useComercioYPlanoStore } from '@/data/comercioPlanoStore';

interface ItemProductoAliado { id: string; nombre: string; precioCop: number; stock: number; }

export default function AliadosDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [estadoAprobacionComercio, setEstadoAprobacionComercio] = useState<"aprobado" | "pendiente">("aprobado");
  const [nodoAliadoId, setNodoAliadoId] = useState<number>(1);
  const [alerta, setAlerta] = useState('');
  const [nombreOperador, setNombreOperador] = useState('');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [editandoComercio, setEditandoComercio] = useState(false);
  const [formComercioNombre, setFormComercioNombre] = useState('');
  const [formComercioTel, setFormComercioTel] = useState('');
  const [formComercioRut, setFormComercioRut] = useState('');
  const [formComercioDir, setFormComercioDir] = useState('');
  const [formComercioVisible, setFormComercioVisible] = useState(true);
  const [catalogo, setCatalogo] = useState<ItemProductoAliado[]>([
    { id: 'prod-1', nombre: 'Tour Guiado Arte Urbano + Historia Viva', precioCop: 65000, stock: 25 },
    { id: 'prod-2', nombre: 'Combo Gastronomico Mirador 360', precioCop: 48000, stock: 40 },
    { id: 'prod-3', nombre: 'Souvenir Coleccion Neon Comuna 13', precioCop: 35000, stock: 60 },
  ]);
  const [nuevoProdNombre, setNuevoProdNombre] = useState('');
  const [nuevoProdPrecio, setNuevoProdPrecio] = useState(50000);
  const [nuevoProdStock, setNuevoProdStock] = useState(20);
  const [prodPosId, setProdPosId] = useState('prod-1');
  const [cantPos, setCantPos] = useState(1);
  const [cliNombre, setCliNombre] = useState('');
  const [cliDoc, setCliDoc] = useState('');
  const [cliEmail, setCliEmail] = useState('');
  const [cliTel, setCliTel] = useState('');
  const [ultimaFactura, setUltimaFactura] = useState<FacturaPos | null>(null);

  const { operaciones, comerciosGam, ajustarPuntosComercio, cambiarEstadoReserva } = useEcosistemaRealComuna13();
  const { comercios, guardarComercio, facturas, registrarFacturaPos } = useComercioYPlanoStore();

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { router.replace('/acceso?redirect=/aliados/dashboard'); return; }
      setUser(u);
      const nombreReal = u.displayName || u.email?.split("@")[0] || "Comercio Aliado";
      setNombreOperador(nombreReal);
      setFormComercioNombre(nombreReal);
      const emailLower = (u.email || "").trim().toLowerCase();
      if (emailLower !== SUPERADMIN_EMAIL) {
        const db = getFirestore();
        getDoc(doc(db, 'comercios_c13', emailLower))
          .then(async (snap) => {
            if (!snap.exists() || snap.data()?.estado !== 'aprobado') {
              await signOut(auth);
              localStorage.removeItem('pc13_rol');
              router.replace('/acceso?redirect=/aliados/dashboard');
            }
          })
          .catch(async () => {
            await signOut(auth);
            router.replace('/acceso?redirect=/aliados/dashboard');
          });
      }
      const esAdmin = emailLower === "portalcomuna13@gmail.com";
      const claveAprob = "c13_comercio_aprobado_" + emailLower;
      if (!esAdmin && typeof window !== "undefined" && localStorage.getItem(claveAprob) !== "SI") {
        setEstadoAprobacionComercio("pendiente");
        fetch("/api/notificaciones/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: "portalcomuna13@gmail.com",
            subject: "Solicitud de Acceso Comercio: " + nombreReal,
            html: "<p>El comercio <strong>" + nombreReal + "</strong> (" + emailLower + ") solicita aprobación para operar en Portal Comuna 13. Inicia en Nivel 1: Emprendedor.</p>",
          }),
        }).catch(() => {});
        if (emailLower) {
          fetch("/api/notificaciones/resend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: emailLower,
              subject: "Confirmación de Solicitud de Cuenta Comercio - Portal Comuna 13",
              html: "<p>Hola <strong>" + nombreReal + "</strong>, recibimos tu solicitud para abrir tu cuenta de comercio en Portal Comuna 13. El Superadmin revisará tu registro y al aprobarse iniciarás en <strong>Nivel 1: Emprendedor</strong>.</p>",
            }),
          }).catch(() => {});
        }
      }
      setCargando(false);
    });
    return () => unsub();
  }, [router]);

  const comercioInfo = comercios[nodoAliadoId];
  useEffect(() => {
    if (comercioInfo) {
      setFormComercioNombre(comercioInfo.nombre);
      setFormComercioTel(comercioInfo.telefono);
      setFormComercioRut(comercioInfo.rut);
      setFormComercioDir(comercioInfo.direccion);
      setFormComercioVisible(comercioInfo.visible);
    }
  }, [comercioInfo]);

  const avisar = (msg: string) => { setAlerta(msg); setTimeout(() => setAlerta(''), 3500); };
  const handleLogout = async () => { await signOut(getAuth()); try { localStorage.removeItem('pc13_rol'); } catch {} router.replace('/acceso'); };
  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !nombreOperador.trim()) return;
    setGuardandoPerfil(true);
    try { await updateProfile(user, { displayName: nombreOperador.trim() }); avisar('Cambios del perfil guardados'); } finally { setGuardandoPerfil(false); }
  };
  const handleGuardarDatosComercio = async (e: React.FormEvent) => {
    e.preventDefault();
    await guardarComercio(nodoAliadoId, { nombre: formComercioNombre.trim() || comercioInfo.nombre, telefono: formComercioTel.trim(), rut: formComercioRut.trim(), direccion: formComercioDir.trim(), visible: formComercioVisible });
    setEditandoComercio(false);
    avisar('Comercio actualizado: ' + formComercioNombre.trim());
  };
  const handleEliminarComercio = async () => {
    await guardarComercio(nodoAliadoId, { visible: false, eliminado: true });
    setEditandoComercio(false);
    avisar('Comercio ocultado/eliminado');
  };
  const imprimirFacturaHtml = (fac: FacturaPos) => {
    const w = window.open('', '_blank', 'width=720,height=820');
    if (!w) return;
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Factura ' + fac.numeroFactura + '</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;font-size:13px}th{background:#0f172a;color:#fff}</style></head><body><h2>FACTURA ' + fac.numeroFactura + ' - ' + fac.comercioNombre + '</h2><p>RUT: ' + (comercioInfo?.rut || '') + ' | Tel: ' + (comercioInfo?.telefono || '') + '</p><p>Cliente: <strong>' + fac.clienteNombre + '</strong> (' + fac.clienteDocumento + ') | ' + fac.clienteEmail + '</p><table><thead><tr><th>Producto</th><th>Cant</th><th>Total</th><th>Neto 90%</th><th>Superadmin 10%</th></tr></thead><tbody><tr><td>' + fac.productoNombre + '</td><td>' + fac.cantidad + '</td><td>$' + fac.subtotalCop.toLocaleString('es-CO') + '</td><td>$' + fac.netoComercio90.toLocaleString('es-CO') + '</td><td>$' + fac.comisionSuperadmin10.toLocaleString('es-CO') + '</td></tr></tbody></table><script>window.onload=function(){window.print();}</script></body></html>');
    w.document.close();
  };
  const handleFacturarPos = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = catalogo.find((c) => c.id === prodPosId) || catalogo[0];
    if (!prod || !cliNombre.trim()) return;
    const subtotalCop = prod.precioCop * Math.max(1, Number(cantPos) || 1);
    const fac = registrarFacturaPos({ nodoId: nodoAliadoId, comercioNombre: comercioInfo?.nombre || 'Comercio C13', productoNombre: prod.nombre, cantidad: Math.max(1, Number(cantPos) || 1), clienteNombre: cliNombre.trim(), clienteDocumento: cliDoc.trim() || '222222222', clienteEmail: cliEmail.trim() || 'cliente@portalcomuna13.com', clienteTelefono: cliTel.trim() || '+57 3000000000', subtotalCop });
    setUltimaFactura(fac);
    ajustarPuntosComercio(nodoAliadoId, 220, subtotalCop, 1, 0);
    try { await addDoc(collection(getFirestore(), 'transacciones'), { referencia: fac.numeroFactura, nodoId: nodoAliadoId, comercioNombre: fac.comercioNombre, turistaEmail: fac.clienteEmail, subtotal: fac.subtotalCop, netoComercio90: fac.netoComercio90, comisionPlataforma10: fac.comisionSuperadmin10, creadoEn: serverTimestamp() }); } catch {}
    fetch('/api/notificaciones/resend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'factura', para: fac.clienteEmail, clienteNombre: fac.clienteNombre, comercioNombre: fac.comercioNombre, codigo: fac.numeroFactura, detalle: fac.productoNombre + ' x' + fac.cantidad, totalCop: fac.subtotalCop }) }).catch(() => {});
    setCliNombre(''); setCliDoc(''); setCliEmail(''); setCliTel('');
    avisar('Factura ' + fac.numeroFactura + ' emitida (90/10) y enviada via Resend');
  };

  const comercioActual = useMemo(() => comerciosGam.find((c) => c.nodoId === nodoAliadoId) || comerciosGam[0], [comerciosGam, nodoAliadoId]);
  const rangoComercio = useMemo(() => calcularNivel(comercioActual?.puntosReputacion || 0, RANGOS_COMERCIO), [comercioActual]);
  const reservasComercio = useMemo(() => operaciones.filter((op) => op.nodoId === nodoAliadoId), [operaciones, nodoAliadoId]);
  const facturasComercio = useMemo(() => facturas.filter((f) => f.nodoId === nodoAliadoId), [facturas, nodoAliadoId]);
  const ingresosNetos90 = useMemo(() => reservasComercio.filter((r) => r.estado === 'completada').reduce((a, r) => a + r.netoComercioCop, 0) + facturasComercio.reduce((a, f) => a + f.netoComercio90, 0), [reservasComercio, facturasComercio]);
  const handleAgregarProducto = (e: React.FormEvent) => { e.preventDefault(); if (!nuevoProdNombre.trim()) return; setCatalogo((prev) => [{ id: 'prod-' + Date.now(), nombre: nuevoProdNombre.trim(), precioCop: Number(nuevoProdPrecio) || 0, stock: Number(nuevoProdStock) || 1 }, ...prev]); ajustarPuntosComercio(nodoAliadoId, 120); setNuevoProdNombre(''); avisar('Producto publicado (+120 pts)'); };
  const eliminarItem = (id: string) => { setCatalogo((prev) => prev.filter((item) => item.id !== id)); avisar('Producto retirado'); };
  const formatCOP = (val: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);
  if (cargando) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-cyan-400">Cargando Comercio Aliado...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-cyan-500 px-2 py-0.5 text-xs font-extrabold text-slate-950">COMERCIO ALIADO</span>
              <span className={'rounded-full border px-3 py-0.5 text-xs font-black ' + rangoComercio.actual.badgeColor}>NIVEL 1: EMPRENDEDOR</span>
              {!comercioInfo?.visible && <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">OCULTO</span>}
            </div>
            <h1 className="mt-1.5 text-xl font-bold text-white">{comercioInfo?.nombre || 'Comercio Aliado'}</h1>
            <p className="text-xs text-slate-400">Operador: {nombreOperador} &middot; RUT: {comercioInfo?.rut} &middot; Tel: {comercioInfo?.telefono}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {alerta && <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">{alerta}</span>}
            {(user?.email || "").toLowerCase() === "portalcomuna13@gmail.com" && (
              <select value={nodoAliadoId} onChange={(e) => setNodoAliadoId(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-cyan-300">
              {DIRECTORIO_33.map((n) => (<option key={n.id} value={n.id}>Nodo #{n.id} - {comercios[n.id]?.nombre || n.nombre}</option>))}
            </select>
            )}
            <button type="button" onClick={() => setEditandoComercio((v) => !v)} className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300">Editar Datos Comercio</button>
            <Link href="/" className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white">Mapa 3D</Link>
            <button type="button" onClick={handleLogout} className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white">Salir</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleGuardarPerfil} className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-xs lg:col-span-5">
            <h2 className="text-sm font-bold text-amber-400">Mi Perfil de Operador</h2>
            <div><label className="text-slate-400">Nombre visible</label><input type="text" value={nombreOperador} onChange={(e) => setNombreOperador(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            <button type="submit" disabled={guardandoPerfil} className="w-full rounded-lg bg-amber-400 py-2 font-black text-slate-950">{guardandoPerfil ? 'Guardando...' : 'Guardar Cambios de Perfil'}</button>
          </form>
          <form onSubmit={handleGuardarDatosComercio} className={'space-y-3 rounded-xl border p-5 text-xs lg:col-span-7 ' + (editandoComercio ? 'border-amber-400 bg-slate-900' : 'border-cyan-500/30 bg-slate-900/70')}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-cyan-400">Datos del Comercio (Nodo #{nodoAliadoId})</h2>
              <button type="button" onClick={() => setFormComercioVisible((v) => !v)} className={'rounded px-2.5 py-1 text-[11px] font-bold ' + (formComercioVisible ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400')}>{formComercioVisible ? 'Visible' : 'Oculto'}</button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><label className="text-slate-400">Nombre Comercial (Ej. Kraken Digital Labs)</label><input type="text" value={formComercioNombre} onChange={(e) => setFormComercioNombre(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-bold text-white" /></div>
              <div><label className="text-slate-400">RUT / NIT</label><input type="text" value={formComercioRut} onChange={(e) => setFormComercioRut(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">WhatsApp / Contacto</label><input type="text" value={formComercioTel} onChange={(e) => setFormComercioTel(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">Direccion</label><input type="text" value={formComercioDir} onChange={(e) => setFormComercioDir(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button type="button" onClick={handleEliminarComercio} className="rounded-lg border border-rose-500/40 px-3 py-2 font-bold text-rose-300">Ocultar / Eliminar Comercio</button>
              <button type="submit" className="rounded-lg bg-cyan-500 px-5 py-2 font-black text-slate-950">Guardar Datos del Comercio</button>
            </div>
          </form>
        </section>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-emerald-400">Ingresos Netos (90%)</span><p className="mt-1.5 text-xl font-extrabold text-white">{formatCOP((comercioActual?.ventasCerradasCop || 0) * 0.9 + ingresosNetos90)}</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-cyan-400">Facturas POS</span><p className="mt-1.5 text-xl font-extrabold text-white">{facturasComercio.length}</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-amber-400">Reservas</span><p className="mt-1.5 text-xl font-extrabold text-white">{reservasComercio.length}</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-fuchsia-400">Rango Comercial</span><p className="mt-1.5 text-xl font-extrabold text-white">Emprendedor</p></div>
        </section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleFacturarPos} className="space-y-3 rounded-xl border border-emerald-500/40 bg-slate-900/75 p-5 text-xs lg:col-span-6">
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">CAJA POS &middot; REGISTRO CLIENTE &amp; FACTURA</span>
            <h2 className="text-base font-bold text-white">Facturar Producto y Registrar Cliente</h2>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2"><label className="text-slate-400">Producto</label><select value={prodPosId} onChange={(e) => setProdPosId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">{catalogo.map((p) => (<option key={p.id} value={p.id}>{p.nombre} ({formatCOP(p.precioCop)})</option>))}</select></div>
              <div><label className="text-slate-400">Cantidad</label><input type="number" min={1} value={cantPos} onChange={(e) => setCantPos(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="text-slate-400">Nombre Cliente *</label><input type="text" required value={cliNombre} onChange={(e) => setCliNombre(e.target.value)} placeholder="Camila Restrepo" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">Cedula / NIT</label><input type="text" value={cliDoc} onChange={(e) => setCliDoc(e.target.value)} placeholder="1037654321" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">Email (Resend)</label><input type="email" value={cliEmail} onChange={(e) => setCliEmail(e.target.value)} placeholder="cliente@correo.com" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400">Telefono</label><input type="text" value={cliTel} onChange={(e) => setCliTel(e.target.value)} placeholder="+57 300..." className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 py-2.5 text-xs font-black text-slate-950">Emitir Factura y Liquidar 90/10</button>
            {ultimaFactura && (
              <div className="flex items-center justify-between rounded-lg border border-amber-400/50 bg-amber-500/10 p-3">
                <span><strong className="text-amber-300">{ultimaFactura.numeroFactura}</strong> - {ultimaFactura.clienteNombre}</span>
                <button type="button" onClick={() => imprimirFacturaHtml(ultimaFactura)} className="rounded bg-amber-400 px-3 py-1 font-extrabold text-slate-950">Imprimir Factura</button>
              </div>
            )}
          </form>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-6">
            <h2 className="text-base font-bold text-white">Reporte de Ventas Comercio (90%) ({facturasComercio.length})</h2>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
              {facturasComercio.length === 0 ? (<p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">Sin facturas POS aun.</p>) : facturasComercio.map((f) => (
                <div key={f.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                  <div><span className="font-bold text-cyan-300">{f.numeroFactura}</span> &middot; <strong className="text-white">{f.clienteNombre}</strong><span className="block text-[11px] text-emerald-400">Neto 90%: {formatCOP(f.netoComercio90)} (10% Superadmin: {formatCOP(f.comisionSuperadmin10)})</span></div>
                  <button type="button" onClick={() => imprimirFacturaHtml(f)} className="rounded border border-slate-700 px-2.5 py-1 font-bold text-amber-300">Imprimir</button>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-base font-bold text-white">Operaciones y Reservas Entrantes ({reservasComercio.length})</h2>
          <div className="mt-4 space-y-3">
            {reservasComercio.length === 0 ? (<p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">No hay reservas pendientes.</p>) : reservasComercio.map((op) => (
              <div key={op.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div><span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-300">{op.codigo}</span> <strong className="text-sm text-white">{op.turistaNombre}</strong><p className="mt-1 text-xs text-slate-300">{op.experiencia} - {op.fecha} ({op.personas} pers.) - Neto 90%: <strong className="text-emerald-400">{formatCOP(op.netoComercioCop)}</strong></p></div>
                <div className="flex items-center gap-2">
                  {op.estado === 'pendiente' && (<button type="button" onClick={() => { cambiarEstadoReserva(op.id, 'confirmada'); avisar('Confirmada'); }} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950">Confirmar</button>)}
                  {op.estado !== 'completada' && (<button type="button" onClick={() => { cambiarEstadoReserva(op.id, 'completada'); avisar('Liquidada +350 pts'); }} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950">Completar (+350 pts)</button>)}
                  <span className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-bold uppercase text-amber-300">{op.estado}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAgregarProducto} className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-xs lg:col-span-5">
            <h2 className="text-sm font-bold text-cyan-400">Agregar Producto (+120 pts)</h2>
            <input type="text" required value={nuevoProdNombre} onChange={(e) => setNuevoProdNombre(e.target.value)} placeholder="Nombre del Producto / Tour" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" value={nuevoProdPrecio} onChange={(e) => setNuevoProdPrecio(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <input type="number" value={nuevoProdStock} onChange={(e) => setNuevoProdStock(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
            <button type="submit" className="w-full rounded-lg bg-cyan-500 py-2 font-bold text-slate-950">Publicar en Vitrina</button>
          </form>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
            <h2 className="text-sm font-bold text-white">Catalogo Activo</h2>
            <div className="mt-3 space-y-2">
              {catalogo.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div><p className="text-xs font-bold text-white">{item.nombre}</p><p className="text-[11px] text-slate-400">{formatCOP(item.precioCop)} - Stock: {item.stock}</p></div>
                  <button type="button" onClick={() => eliminarItem(item.id)} className="rounded-lg border border-rose-500/40 px-3 py-1 text-xs text-rose-300">Quitar</button>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="rounded-xl border border-amber-500/30 bg-slate-900/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400">Kit Fisico QR / NFC · Nodo #{nodoAliadoId}</h2>
              <p className="mt-1 text-xs text-slate-300">
                Enlace directo para grabar en etiquetas NFC o imprimir en mesa/mostrador:{' '}
                <code className="rounded bg-slate-950 px-2 py-0.5 text-cyan-300">
                  https://portalcomuna13.krakendigitalabs.com/?nodo={nodoAliadoId}
                </code>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  const url = 'https://portalcomuna13.krakendigitalabs.com/?nodo=' + nodoAliadoId;
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(url);
                  }
                }}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 font-semibold text-cyan-300 hover:bg-cyan-500/20"
              >
                Copiar URL NFC
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = 'https://portalcomuna13.krakendigitalabs.com/?nodo=' + nodoAliadoId;
                  const qrImg = 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=' + encodeURIComponent(url);
                  const w = window.open('', '_blank', 'width=440,height=560');
                  if (w) {
                    w.document.write('<html><body style="font-family:sans-serif;text-align:center;padding:24px;"><h2>Portal Comuna 13</h2><h3>' + (comercioInfo?.nombre || 'Nodo #' + nodoAliadoId) + '</h3><img src="' + qrImg + '" alt="QR Nodo"/><p style="font-size:12px;">Escanea o acerca tu celular (NFC) para ver menu y pagar con Wompi</p><p style="font-size:11px;color:#555;">' + url + '</p><script>window.onload=function(){window.print();}</script></body></html>');
                    w.document.close();
                  }
                }}
                className="rounded-lg bg-amber-500 px-3 py-2 font-bold text-slate-950 hover:bg-amber-400"
              >
                Imprimir Cartel QR
              </button>
              <button
                type="button"
                onClick={() => {
                  const filas = [
                    ['NodoID', 'Comercio', 'EnlaceQR_NFC', 'CatalogoItems'].join(','),
                    [
                      nodoAliadoId,
                      '"' + String(comercioInfo?.nombre || 'Nodo #' + nodoAliadoId).replace(/"/g, '""') + '"',
                      'https://portalcomuna13.krakendigitalabs.com/?nodo=' + nodoAliadoId,
                      catalogo.length,
                    ].join(','),
                  ];
                  const blob = new Blob([filas.join('\n')], { type: 'text/csv;charset=utf-8;' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'reporte-aliado-nodo-' + nodoAliadoId + '.csv';
                  a.click();
                }}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                Exportar CSV Aliado
              </button>
            </div>
          </div>
        </section>
        {user && (
        <SuiteContableYComercial
          user={user}
          nombreComercio={formComercioNombre || nombreOperador}
          rutComercio={formComercioRut}
          direccionComercio={formComercioDir}
          telefonoComercio={formComercioTel}
          ventasTotalesCop={facturas.reduce((a, f) => a + f.subtotalCop, 0)}
          cantidadFacturas={facturas.length}
          onComprarInventario={(titulo, monto) => setAlerta("✓ Orden lista para checkout Wompi: " + titulo + " ($" + monto.toLocaleString("es-CO") + ")")}
        />
      )}
      {(user?.email || "").toLowerCase() === "portalcomuna13@gmail.com" && <PanelAprobacionesComercio superadminEmail="portalcomuna13@gmail.com" />}
      <EstudioPlanoPropiedad esSuperadmin={(user?.email || "").toLowerCase() === "portalcomuna13@gmail.com"} propiedadId={'P-' + String(nodoAliadoId).padStart(2, '0')} tituloPropiedad={comercioInfo?.nombre || 'Propiedad Comuna 13'} />
        <ModuloResenasVisitantes nodoIdInicial={nodoAliadoId} tituloSeccion="Reputacion y Resenas de Visitantes" />
        <PanelLedCanal247 esSuperadmin={(user?.email || "").toLowerCase() === "portalcomuna13@gmail.com"} />
      </main>
    </div>
  );
}
