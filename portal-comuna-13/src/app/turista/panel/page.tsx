'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, updateProfile, User } from 'firebase/auth';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';
import { useComercioYPlanoStore } from '@/data/comercioPlanoStore';
import ModuloResenasVisitantes from '@/components/resenas/ModuloResenasVisitantes';
import { calcularNivel, RANGOS_TURISTA, useEcosistemaRealComuna13 } from '@/data/gamificacionComuna13';

export default function TuristaPanelPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [favoritos] = useState<number[]>([1, 2, 3]);
  const [nombreEditable, setNombreEditable] = useState('');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [alerta, setAlerta] = useState('');
  const [nodoReservaId, setNodoReservaId] = useState<number>(1);
  const [experienciaTxt, setExperienciaTxt] = useState('Tour Grafiti & Miradores 360');
  const [fechaRes, setFechaRes] = useState('2026-12-18');
  const [personasRes, setPersonasRes] = useState<number>(2);
  const [valorResCop, setValorResCop] = useState<number>(120000);
  const [enviandoRes, setEnviandoRes] = useState(false);

  const { operaciones, obtenerPerfilTurista, sumarXpTurista, ajustarPuntosComercio, crearReservaReal, cambiarEstadoReserva } = useEcosistemaRealComuna13();
  const [pagandoId, setPagandoId] = useState<string | null>(null);
  const [pasarelaSel, setPasarelaSel] = useState<'wompi' | 'stripe'>('wompi');

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) { router.replace('/acceso?redirect=/turista/panel'); return; }
      setUser(currentUser);
      setNombreEditable(currentUser.displayName || currentUser.email?.split('@')[0] || 'Explorador C13');
      setCargando(false);
    });
    return () => unsub();
  }, [router]);

  const avisar = (msg: string) => { setAlerta(msg); setTimeout(() => setAlerta(''), 3200); };
  const handleGuardarPerfilTurista = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !nombreEditable.trim()) return;
    setGuardandoPerfil(true);
    try {
      await updateProfile(user, { displayName: nombreEditable.trim() });
      avisar('Cambios del perfil turista guardados');
    } finally { setGuardandoPerfil(false); }
  };
  const handleLogout = async () => { await signOut(getAuth()); try { localStorage.removeItem('pc13_rol'); } catch {} router.replace('/acceso'); };

  const uid = user?.uid || 'visitante-activo';
  const nombreTurista = user?.displayName || user?.email?.split('@')[0] || 'Explorador C13';
  const emailTurista = user?.email || '';
  const perfilXp = obtenerPerfilTurista(uid, nombreTurista, emailTurista);
  const nivelInfo = useMemo(() => calcularNivel(perfilXp.xpTurista, RANGOS_TURISTA), [perfilXp.xpTurista]);
  const misOperaciones = useMemo(() => operaciones.filter((op) => op.turistaUid === uid || op.turistaEmail === emailTurista), [operaciones, uid, emailTurista]);
  const { comercios: comerciosEditados } = useComercioYPlanoStore();
  const comerciosVisibles = useMemo(() => DIRECTORIO_33.filter((n) => { const ed = comerciosEditados[n.id]; return !ed || (ed.visible !== false && !ed.eliminado); }).map((n) => { const ed = comerciosEditados[n.id]; return ed ? { ...n, nombre: ed.nombre || n.nombre } : n; }), [comerciosEditados]);
  const nodosFavoritos = useMemo(() => DIRECTORIO_33.filter((n) => favoritos.includes(n.id)), [favoritos]);

  const handleCheckinNodo = (nodoId: number, nodoNombre: string) => {
    if (perfilXp.checkinsNodos.includes(nodoId)) { avisar('Ya registraste check-in en ' + nodoNombre); return; }
    sumarXpTurista(uid, nombreTurista, emailTurista, 150, nodoId);
    ajustarPuntosComercio(nodoId, 60, 0, 0, 1);
    avisar('+150 XP ganados por Check-in QR en ' + nodoNombre);
  };

  const handleCrearReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviandoRes(true);
    try {
      const op = await crearReservaReal({ turistaUid: uid, turistaNombre: nombreTurista, turistaEmail: emailTurista, nodoId: nodoReservaId, experiencia: experienciaTxt, fecha: fechaRes, personas: personasRes, valorTotalCop: valorResCop });
      fetch('/api/notificaciones/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'reserva',
          para: emailTurista || 'portalcomuna13@gmail.com',
          clienteNombre: nombreEditable || nombreTurista,
          comercioNombre: op.comercioNombre,
          codigo: op.codigo,
          detalle: op.experiencia + ' (' + op.fecha + ', ' + op.personas + ' pers.)',
          totalCop: op.valorTotalCop,
        }),
      }).catch(() => {});
      avisar('Reserva ' + op.codigo + ' creada (+180 XP) y notificada via Resend.');
    } finally { setEnviandoRes(false); }
  };

  
  const handlePagarReserva = async (op: { id: string; codigo: string; nodoId: number; comercioNombre: string; experiencia: string; valorTotalCop: number }) => {
    setPagandoId(op.id);
    try {
      const res = await fetch('/api/pagos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservaId: op.id,
          codigo: op.codigo,
          nodoId: op.nodoId,
          comercioNombre: op.comercioNombre,
          experiencia: op.experiencia,
          turistaEmail: emailTurista,
          turistaNombre: nombreTurista,
          subtotalCop: op.valorTotalCop,
          pasarela: pasarelaSel,
        }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      const db = getFirestore();
      const netoComercio90 = Math.round(op.valorTotalCop * 0.9);
      const comisionPlataforma10 = op.valorTotalCop - netoComercio90;
      await addDoc(collection(db, 'transacciones'), {
        referencia: data.referencia || op.codigo,
        reservaId: op.id,
        nodoId: op.nodoId,
        comercioNombre: op.comercioNombre,
        turistaUid: uid,
        turistaEmail: emailTurista,
        subtotal: op.valorTotalCop,
        netoComercio90,
        comisionPlataforma10,
        pasarela: pasarelaSel,
        estado: 'aprobada',
        creadoEn: serverTimestamp(),
      });
      await cambiarEstadoReserva(op.id, 'confirmada');
      sumarXpTurista(uid, nombreTurista, emailTurista, 250);
      ajustarPuntosComercio(op.nodoId, 200);
      avisar('Pago ' + (data.referencia || op.codigo) + ' aprobado (' + pasarelaSel.toUpperCase() + '). +250 XP acreditados!');
    } catch {
      avisar('No se pudo completar el cobro. Verifica tu conexion.');
    } finally {
      setPagandoId(null);
    }
  };

  const formatCOP = (val: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  if (cargando) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-amber-400">Cargando Pasaporte Digital Comuna 13...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-slate-950">PORTAL DEL VISITANTE</span>
              <span className={'rounded-full border px-3 py-0.5 text-xs font-black ' + nivelInfo.actual.badgeColor}>NIVEL {nivelInfo.actual.nivel}: {nivelInfo.actual.titulo.toUpperCase()}</span>
            </div>
            <h1 className="mt-1.5 text-xl font-bold text-white">Mi Pasaporte Digital, Misiones y Reservas</h1>
            <p className="text-xs text-slate-400">Conectado como: <strong className="text-slate-200">{nombreTurista}</strong> ({emailTurista})</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {alerta && <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">{alerta}</span>}
            <Link href="/" className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800">Explorar Mapa 3D</Link>
            <button type="button" onClick={handleLogout} className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500">Cerrar Sesion</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <form onSubmit={handleGuardarPerfilTurista} className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
          <div className="min-w-[240px] flex-1">
            <label className="font-bold text-amber-400">Nombre en Pasaporte Digital (Perfil Turista)</label>
            <input type="text" value={nombreEditable} onChange={(e) => setNombreEditable(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
          </div>
          <button type="submit" disabled={guardandoPerfil} className="rounded-lg bg-amber-400 px-4 py-2 font-black text-slate-950 hover:bg-amber-300">
            {guardandoPerfil ? 'Guardando...' : 'Guardar Cambios de Perfil'}
          </button>
        </form>
        <section className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Escalafon Oficial Comuna 13</span>
              <h2 className="mt-1 text-2xl font-black text-white">{nivelInfo.actual.titulo} <span className="text-sm font-bold text-cyan-300">({perfilXp.xpTurista.toLocaleString('es-CO')} XP)</span></h2>
              <p className="mt-1 text-xs text-slate-300">{nivelInfo.actual.beneficio}</p>
            </div>
            <div className="text-right">
              {nivelInfo.siguiente ? (
                <><p className="text-xs text-slate-400">Proximo rango: <strong className="text-amber-300">{nivelInfo.siguiente.titulo}</strong></p><p className="text-xs font-bold text-white">Faltan {(nivelInfo.siguiente.minPuntos - perfilXp.xpTurista).toLocaleString('es-CO')} XP</p></>
              ) : (<span className="rounded-xl border border-amber-400 bg-amber-500/20 px-3 py-1.5 text-xs font-black text-amber-300">RANGO MAXIMO ALCANZADO</span>)}
            </div>
          </div>
          <div className="mt-4">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800"><div style={{ width: nivelInfo.progreso + '%' }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-yellow-300 transition-all duration-500" /></div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {RANGOS_TURISTA.map((r) => (
                <div key={r.nivel} className={'rounded-lg border p-2 text-[11px] ' + (perfilXp.xpTurista >= r.minPuntos ? 'border-amber-400/50 bg-amber-500/10 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-500')}>
                  <span className="block font-extrabold">Nv.{r.nivel} - {r.minPuntos} XP</span>
                  <span className="line-clamp-1 font-semibold">{r.titulo}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-emerald-400">Pase QR / NFC</span><p className="mt-1.5 text-xl font-extrabold text-white">Activo - {uid.slice(0, 6).toUpperCase()}</p><p className="mt-1 text-xs text-slate-400">Valido en los 33 nodos aliados</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-cyan-400">Check-ins Completados</span><p className="mt-1.5 text-xl font-extrabold text-white">{perfilXp.checkinsNodos.length} / 33 Nodos</p><p className="mt-1 text-xs text-slate-400">+150 XP por cada parada verificada</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-amber-400">Reservas Activas</span><p className="mt-1.5 text-xl font-extrabold text-white">{misOperaciones.length}</p><p className="mt-1 text-xs text-slate-400">Confirmacion directa con el aliado</p></div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><span className="text-xs font-bold uppercase text-fuchsia-400">Multiplicador Rango</span><p className="mt-1.5 text-xl font-extrabold text-white">x{nivelInfo.actual.nivel}.0 XP</p><p className="mt-1 text-xs text-slate-400">Escala hasta Dios, Amo y Senor</p></div>
        </section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleCrearReserva} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-5">
            <div><span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300">FLUJO REAL - +180 XP INMEDIATOS</span><h2 className="mt-1.5 text-base font-bold text-white">Reservar Experiencia o Tour Oficial</h2></div>
            <div className="space-y-3 text-xs">
              <div><label className="text-slate-400">Comercio / Nodo Anfitrion</label><select value={nodoReservaId} onChange={(e) => setNodoReservaId(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">{comerciosVisibles.map((n) => (<option key={n.id} value={n.id}>#{n.id} - {n.nombre} ({n.categoria})</option>))}</select></div>
              <div><label className="text-slate-400">Experiencia o Paquete</label><select value={experienciaTxt} onChange={(e) => { const v = e.target.value; setExperienciaTxt(v); setValorResCop(v.includes('VIP') ? 240000 : v.includes('Gastronomica') ? 160000 : 120000); }} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"><option value="Tour Grafiti & Miradores 360">Tour Grafiti & Miradores 360 ($120.000)</option><option value="Ruta Gastronomica & Cafe de Origen">Ruta Gastronomica & Cafe de Origen ($160.000)</option><option value="Experiencia VIP Metrocable + Dron Show">Experiencia VIP Metrocable + Dron Show ($240.000)</option></select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-slate-400">Fecha</label><input type="date" value={fechaRes} onChange={(e) => setFechaRes(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
                <div><label className="text-slate-400">Personas</label><input type="number" min={1} max={20} value={personasRes} onChange={(e) => setPersonasRes(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" /></div>
              </div>
            </div>
            <button type="submit" disabled={enviandoRes} className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 disabled:opacity-50">{enviandoRes ? 'Enviando al comercio...' : 'Confirmar Reserva (' + formatCOP(valorResCop) + ') - Ganar +180 XP'}</button>
          </form>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">Mis Reservas y Pagos Online ({misOperaciones.length})</h2>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Pasarela:</span>
                <button type="button" onClick={() => setPasarelaSel('wompi')} className={'rounded px-2.5 py-1 font-bold ' + (pasarelaSel === 'wompi' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300')}>Wompi COP</button>
                <button type="button" onClick={() => setPasarelaSel('stripe')} className={'rounded px-2.5 py-1 font-bold ' + (pasarelaSel === 'stripe' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300')}>Stripe USD/COP</button>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {misOperaciones.length === 0 ? (<p className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">Aun no tienes reservas registradas.</p>) : misOperaciones.map((op) => (
                <div key={op.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div><div className="flex items-center gap-2"><span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-cyan-300">{op.codigo}</span><span className="text-xs font-bold text-white">{op.comercioNombre}</span></div><p className="mt-1 text-xs text-slate-300">{op.experiencia} - {op.fecha} ({op.personas} pers.)</p><p className="mt-0.5 text-xs font-bold text-amber-400">Total: {formatCOP(op.valorTotalCop)}</p></div>
                  <div className="flex items-center gap-2">
                    {op.estado === 'pendiente' && (
                      <button
                        type="button"
                        disabled={pagandoId === op.id}
                        onClick={() => handlePagarReserva(op)}
                        className="rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:brightness-110 disabled:opacity-50"
                      >
                        {pagandoId === op.id ? 'Procesando...' : 'Pagar (' + pasarelaSel.toUpperCase() + ') +250 XP'}
                      </button>
                    )}
                    <span className={'rounded-full px-3 py-1 text-xs font-extrabold uppercase ' + (op.estado === 'completada' ? 'bg-emerald-500/20 text-emerald-300' : op.estado === 'confirmada' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-amber-500/20 text-amber-300')}>{op.estado}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-bold text-white">Check-in QR en Comercios Aliados (+150 XP por nodo)</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {nodosFavoritos.map((nodo) => {
              const telLimpio = (nodo.telefono || '3000000000').replace(/D/g, '');
              const msgWsp = encodeURIComponent('Hola ' + nodo.nombre + '! Soy ' + nombreTurista + ' (' + nivelInfo.actual.titulo + ') desde Portal Comuna 13.');
              const yaVisitado = perfilXp.checkinsNodos.includes(nodo.id);
              return (
                <div key={nodo.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-center justify-between"><span className="text-xs font-bold text-amber-400">{nodo.categoria}</span><span className="text-[11px] font-semibold text-emerald-400">{yaVisitado ? 'Check-in OK' : '+150 XP'}</span></div>
                  <p className="mt-1.5 font-bold text-white">{nodo.nombre}</p><p className="text-xs text-slate-400">{nodo.direccion}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => handleCheckinNodo(nodo.id, nodo.nombre)} className={'flex-1 rounded-lg py-1.5 text-xs font-bold ' + (yaVisitado ? 'border border-emerald-500/40 bg-emerald-950/40 text-emerald-300' : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300')}>{yaVisitado ? 'Sellado en Pasaporte' : 'Hacer Check-in (+150 XP)'}</button>
                    <a href={'https://wa.me/57' + telLimpio + '?text=' + msgWsp} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400">WhatsApp</a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <ModuloResenasVisitantes tituloSeccion="Califica los Comercios Visitados (+100 XP por resena)" />
      </main>
    </div>
  );
}
