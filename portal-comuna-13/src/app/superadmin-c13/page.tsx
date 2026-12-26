'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, updateProfile } from 'firebase/auth';
import EstudioPlanoPropiedad from '@/components/planos/EstudioPlanoPropiedad';
import { useComercioYPlanoStore } from '@/data/comercioPlanoStore';
import '@/lib/firebase/config';
import { SUPERADMIN_EMAIL, SuperadminGuard } from '@/components/auth/SuperadminGuard';
import {
  EstadoInfraestructura,
  EstadoServicioLote,
  FUNCIONALIDADES_INICIALES,
  PerfilAfiliadoCiudadela,
  useGobernanzaCiudadela,
} from '@/data/gobernanzaCiudadela';
import { useParcelas3D } from '@/data/parcelas3D';
import { DIRECTORIO_33 } from '@/data/directorio33';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { PERSONAJES_CIUDADELA, CATALOGO_FACULTADES, PUNTOS_INSTITUCIONALES, FacultadCiudadela } from '@/data/ciudadelaGamificada';
import PanelLedCanal247 from '@/components/multimedia/PanelLedCanal247';
import PanelAprobacionesComercio from '@/components/admin/PanelAprobacionesComercio';
import { calcularNivel, RANGOS_COMERCIO, RANGOS_TURISTA, useEcosistemaRealComuna13 } from '@/data/gamificacionComuna13';

type TabCiudadela =
  | 'comando_gamificacion'
  | 'infraestructura'
  | 'perfiles'
  | 'membresias'
  | 'catalogo'
  | 'funcionalidades';

export default function AdminCiudadelaPage() {
  const router = useRouter();
  const { parcelas } = useParcelas3D();
  const {
    estado,
    actualizarInfraestructura,
    actualizarPerfil,
    agregarMembresia,
    actualizarMembresia,
    agregarServicioCatalogo,
    toggleFuncionalidad,
    restaurarGobernanza,
  } = useGobernanzaCiudadela();

  const [correoAutenticado, setCorreoAutenticado] = useState<string>(SUPERADMIN_EMAIL);
  
  const { comercios, guardarComercio, facturas } = useComercioYPlanoStore();
  const [nombreSuperAdmin, setNombreSuperAdmin] = useState<string>('Superadmin Comuna 13');
  const [avisoSuper, setAvisoSuper] = useState<string>('');
  const [nodoEditId, setNodoEditId] = useState<number>(1);
  const [editNombreCom, setEditNombreCom] = useState<string>('');
  const [editTelCom, setEditTelCom] = useState<string>('');
  const [editRutCom, setEditRutCom] = useState<string>('');
  const [editDirCom, setEditDirCom] = useState<string>('');
  const [propPlanoSel, setPropPlanoSel] = useState<string>('P-01');
  const [serialNfc, setSerialNfc] = useState<string>('C13-001');
  const [nodoNfc, setNodoNfc] = useState<number>(1);
  const [hwNfc, setHwNfc] = useState<string>('tarjeta_negra_vip');
  const [modoNfc, setModoNfc] = useState<string>('grupo');
  const [msgNfc, setMsgNfc] = useState<string>('');
  const guardarSerialFirestore = async () => {
    const s = serialNfc.trim().toUpperCase();
    if (!s) return;
    setMsgNfc('Guardando en nube...');
    try {
      await setDoc(doc(db, 'nfc_seriales', s), { serial: s, tipoHardware: hwNfc, nodoId: nodoNfc, modoSala: modoNfc, activo: true, actualizadoEn: new Date().toISOString() }, { merge: true });
      setMsgNfc(`✓ ${s} enrutado en vivo al Nodo #${nodoNfc} (${modoNfc})`);
    } catch {
      setMsgNfc('Error de permisos Firestore para nfc_seriales');
    }
  };
  const [poderesMapa, setPoderesMapa] = useState<Record<string, FacultadCiudadela[]>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('c13_poderes_yessy');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    const init: Record<string, FacultadCiudadela[]> = {};
    PERSONAJES_CIUDADELA.forEach((p) => { init[p.id] = [...p.facultadesIniciales]; });
    return init;
  });
  const togglePoderPersonaje = (personajeId: string, facultad: FacultadCiudadela) => {
    if (personajeId === 'yessy') return;
    setPoderesMapa((prev) => {
      const actuales = prev[personajeId] || [];
      const siguientes = actuales.includes(facultad)
        ? actuales.filter((f) => f !== facultad)
        : [...actuales, facultad];
      const next = { ...prev, [personajeId]: siguientes };
      try { localStorage.setItem('c13_poderes_yessy', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user?.email) setCorreoAutenticado(user.email);
      if (user?.displayName) setNombreSuperAdmin(user.displayName);
    });
    return () => unsub();
  }, []);

  const handleCerrarSesion = async () => {
    await signOut(getAuth());
    try {
      localStorage.removeItem('pc13_rol');
    } catch {
      // Ignorar errores de almacenamiento local
    }
    router.replace('/acceso?redirect=/superadmin-c13');
  };

  const [tab, setTab] = useState<TabCiudadela>('comando_gamificacion');

  useEffect(() => {
    const c = comercios[nodoEditId];
    if (c) {
      setEditNombreCom(c.nombre);
      setEditTelCom(c.telefono);
      setEditRutCom(c.rut);
      setEditDirCom(c.direccion);
    }
  }, [comercios, nodoEditId]);

  const totalComision10Pos = useMemo(() => facturas.reduce((acc, f) => acc + f.comisionSuperadmin10, 0), [facturas]);
  const avisarSuper = (msg: string) => { setAvisoSuper(msg); setTimeout(() => setAvisoSuper(''), 3500); };
  const formatCopSuper = (val: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const handleGuardarPerfilSuper = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = getAuth().currentUser;
    if (!current || !nombreSuperAdmin.trim()) return;
    await updateProfile(current, { displayName: nombreSuperAdmin.trim() });
    avisarSuper('Perfil Superadmin guardado');
  };

  const handleGuardarComercioSuper = async (e: React.FormEvent) => {
    e.preventDefault();
    await guardarComercio(nodoEditId, {
      nombre: editNombreCom.trim(),
      telefono: editTelCom.trim(),
      rut: editRutCom.trim(),
      direccion: editDirCom.trim(),
      visible: true,
      eliminado: false,
    });
    avisarSuper('Comercio #' + nodoEditId + ' actualizado');
  };

  const { operaciones, perfilesXp, comerciosGam, ajustarPuntosComercio, cambiarEstadoReserva } = useEcosistemaRealComuna13();
  const ingresoReservas10 = useMemo(() => operaciones.filter((o) => o.estado === 'completada').reduce((acc, o) => acc + Math.round(o.valorTotalCop * 0.1), 0), [operaciones]);
  const [parcelaId, setParcelaId] = useState<string>('P-01');
  const [busqueda, setBusqueda] = useState<string>('');
  const [alerta, setAlerta] = useState<string>('');

  // Estados para nuevo plan de membresía
  const [nuevoPlanNombre, setNuevoPlanNombre] = useState('');
  const [nuevoPlanPrecio, setNuevoPlanPrecio] = useState(99000);
  const [nuevoPlanComision, setNuevoPlanComision] = useState(10);
  const [nuevoPlanIncluye, setNuevoPlanIncluye] = useState('');

  // Estados para nuevo servicio de catálogo
  const [nuevoSrvNombre, setNuevoSrvNombre] = useState('');
  const [nuevoSrvCat, setNuevoSrvCat] = useState<'Conectividad' | 'Saneamiento' | 'Visibilidad' | 'Logistica'>('Conectividad');
  const [nuevoSrvPrecio, setNuevoSrvPrecio] = useState(40000);
  const [nuevoSrvDesc, setNuevoSrvDesc] = useState('');

  const avisar = (msg: string) => {
    setAlerta(msg);
    setTimeout(() => setAlerta(''), 2600);
  };

  const parcelasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return parcelas;
    return parcelas.filter((p) => {
      const perfil = estado.perfiles.find((x) => x.parcelaId === p.id);
      return (
        p.id.toLowerCase().includes(q) ||
        p.nombreLote.toLowerCase().includes(q) ||
        (perfil?.titularNombre.toLowerCase().includes(q) ?? false)
      );
    });
  }, [parcelas, estado.perfiles, busqueda]);

  const perfilActivo = useMemo(() => {
    return (
      estado.perfiles.find((p) => p.parcelaId === parcelaId) ??
      estado.perfiles[0] ??
      null
    );
  }, [estado.perfiles, parcelaId]);

  const parcelaActual = useMemo(
    () => parcelas.find((p) => p.id === perfilActivo?.parcelaId) ?? null,
    [parcelas, perfilActivo]
  );

  // Cálculo de facturación mensual del perfil seleccionado
  const totalMensualPerfil = useMemo(() => {
    if (!perfilActivo) return 0;
    const plan = estado.membresias.find((m) => m.id === perfilActivo.membresiaId);
    let total = plan ? plan.precioMensual : 0;

    (Object.keys(perfilActivo.serviciosPublicos) as Array<keyof PerfilAfiliadoCiudadela['serviciosPublicos']>).forEach(
      (srvKey) => {
        if (perfilActivo.serviciosPublicos[srvKey] === 'activo') {
          const infra = estado.infraestructura.find((i) => i.id === srvKey);
          if (infra) total += infra.tarifaBaseMensual;
        }
      }
    );

    perfilActivo.catalogoContratadoIds.forEach((catId) => {
      const extra = estado.catalogoExtras.find((e) => e.id === catId);
      if (extra) total += extra.precioMensual;
    });

    return total;
  }, [perfilActivo, estado]);

  const toggleServicioPublico = (
    key: keyof PerfilAfiliadoCiudadela['serviciosPublicos'],
    valor: EstadoServicioLote
  ) => {
    if (!perfilActivo) return;
    actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
      ...prev,
      serviciosPublicos: {
        ...prev.serviciosPublicos,
        [key]: valor,
      },
    }));
    avisar(`Servicio ${key.replace('_', ' ')} actualizado a ${valor.toUpperCase()}`);
  };

  const toggleExtraCatalogo = (extraId: string) => {
    if (!perfilActivo) return;
    actualizarPerfil(perfilActivo.parcelaId, (prev) => {
      const yaTiene = prev.catalogoContratadoIds.includes(extraId);
      return {
        ...prev,
        catalogoContratadoIds: yaTiene
          ? prev.catalogoContratadoIds.filter((id) => id !== extraId)
          : [...prev.catalogoContratadoIds, extraId],
      };
    });
    avisar('Catálogo de servicios del afiliado actualizado');
  };

  const handleCrearMembresia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoPlanNombre.trim()) return;
    agregarMembresia({
      id: `mem-${Date.now()}`,
      nombre: nuevoPlanNombre.trim(),
      nivel: 'Comercio',
      precioMensual: Number(nuevoPlanPrecio) || 0,
      comisionPortalPorcentaje: Number(nuevoPlanComision) || 10,
      incluye: nuevoPlanIncluye
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      activo: true,
    });
    setNuevoPlanNombre('');
    setNuevoPlanIncluye('');
    avisar('Nueva membresía agregada al catálogo');
  };

  const handleCrearServicioCatalogo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoSrvNombre.trim()) return;
    agregarServicioCatalogo({
      id: `ext-${Date.now()}`,
      nombre: nuevoSrvNombre.trim(),
      categoria: nuevoSrvCat,
      precioMensual: Number(nuevoSrvPrecio) || 0,
      descripcion: nuevoSrvDesc.trim() || 'Servicio provisionado por Superadmin Ciudadela.',
    });
    setNuevoSrvNombre('');
    setNuevoSrvDesc('');
    avisar('Nuevo servicio agregado al catálogo');
  };

  const formatCOP = (valor: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  return (
    <SuperadminGuard>
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header Principal Superadmin */}
      <header className="border-b border-slate-800 bg-slate-950/95 px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-emerald-500 px-2 py-0.5 text-xs font-extrabold text-slate-950">
                GOBERNANZA CIUDADELA
              </span>
              <span className="rounded border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                Autenticado: {correoAutenticado}
              </span>
              <h1 className="text-xl font-bold text-white">
                Superadmin · Servicios Públicos, Membresías y Perfiles Vinculados
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Control maestro de Energía, Agua/Acueducto, Internet Fibra, Cable TV, Basuras y provisión de servicios por afiliado.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {alerta && (
              <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                {alerta}
              </span>
            )}
            <Link
              href="/perfil/servicios"
              className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
            >
              Vista Perfil Afiliado
            </Link>
            <Link
              href="/admin/parcelas"
              className="rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50"
            >
              Estudio 3D de Parcelas
            </Link>
            <button
              type="button"
              onClick={() => {
                restaurarGobernanza();
                avisar('Valores de gobernanza restaurados');
              }}
              className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-900/50"
            >
              Restaurar
            </button>
            <Link
              href="/"
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Portal Principal
            </Link>
            <button
              type="button"
              onClick={handleCerrarSesion}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Navegación de módulos de gobernanza */}
        <div className="mx-auto mt-4 flex max-w-7xl flex-wrap gap-2">
          {[
            { id: 'comando_gamificacion', label: '0. Comando Ejecutivo & Ranking Gamificación' },
            { id: 'perfiles', label: '1. Perfiles y Provisión por Lote (P-01..P-25)' },
            { id: 'infraestructura', label: '2. Redes Maestras (Energía, Agua, Internet, Cable, Basuras)' },
            { id: 'membresias', label: '3. Membresías para Vinculados' },
            { id: 'catalogo', label: '4. Catálogo de Servicios Extra' },
            { id: 'funcionalidades', label: '5. Funcionalidades Comercios y Turistas' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as TabCiudadela)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        
        {/* TAB 0: COMANDO EJECUTIVO, OPERACIONES REALES Y GAMIFICACIÓN */}
        {tab === 'comando_gamificacion' && (() => {
          const gmvTotal = operaciones.reduce((acc, o) => acc + (o.estado === 'completada' ? o.valorTotalCop : 0), 0);
          const comision10Total = operaciones.reduce((acc, o) => acc + (o.estado === 'completada' ? o.comisionPortalCop : 0), 0);
          const topComercios = [...comerciosGam].sort((a, b) => b.puntosReputacion - a.puntosReputacion).slice(0, 8);
          const listaTuristas = Object.values(perfilesXp).sort((a, b) => b.xpTurista - a.xpTurista);

          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="rounded-xl border border-emerald-500/40 bg-slate-900/80 p-4">
                  <span className="text-xs font-bold uppercase text-emerald-400">GMV Transaccionado Real</span>
                  <p className="mt-1 text-2xl font-black text-white">{formatCOP(gmvTotal)}</p>
                  <p className="text-xs text-slate-400">Reservas completadas y liquidadas</p>
                </div>
                <div className="rounded-xl border border-amber-500/40 bg-slate-900/80 p-4">
                  <span className="text-xs font-bold uppercase text-amber-400">Ingreso Portal (Split 10%)</span>
                  <p className="mt-1 text-2xl font-black text-white">{formatCOP(comision10Total)}</p>
                  <p className="text-xs text-slate-400">Comisión neta ecosistema</p>
                </div>
                <div className="rounded-xl border border-cyan-500/40 bg-slate-900/80 p-4">
                  <span className="text-xs font-bold uppercase text-cyan-400">Operaciones Totales</span>
                  <p className="mt-1 text-2xl font-black text-white">{operaciones.length}</p>
                  <p className="text-xs text-slate-400">Trazabilidad Turista ↔ Comercio</p>
                </div>
                <div className="rounded-xl border border-fuchsia-500/40 bg-slate-900/80 p-4">
                  <span className="text-xs font-bold uppercase text-fuchsia-400">Eminencias Mundiales</span>
                  <p className="mt-1 text-2xl font-black text-white">
                    {comerciosGam.filter((c) => c.puntosReputacion >= 5000).length} / {comerciosGam.length}
                  </p>
                  <p className="text-xs text-slate-400">Comercios en rango máximo</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
                  <h3 className="text-sm font-bold text-amber-400">
                    �� Ranking Comercios Aliados (Camino a Eminencia Mundial)
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {topComercios.map((c, idx) => {
                      const r = calcularNivel(c.puntosReputacion, RANGOS_COMERCIO);
                      return (
                        <div key={c.nodoId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div>
                            <span className="mr-2 text-xs font-black text-cyan-400">#{idx + 1}</span>
                            <span className="text-xs font-bold text-white">{c.nombre}</span>
                            <span className="ml-2 rounded border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                              {r.actual.titulo} ({c.puntosReputacion} pts)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              ajustarPuntosComercio(c.nodoId, 500);
                              avisar(`+500 pts otorgados a ${c.nombre}`);
                            }}
                            className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400"
                          >
                            +500 pts Impulso
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-5">
                  <h3 className="text-sm font-bold text-cyan-400">
                    � Visitantes Activos &amp; Escalafón (Dios, Amo y Señor)
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {listaTuristas.length === 0 ? (
                      <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
                        Los turistas aparecerán aquí en tiempo real al hacer check-in o reservar en /turista/panel.
                      </p>
                    ) : (
                      listaTuristas.map((t) => {
                        const rt = calcularNivel(t.xpTurista, RANGOS_TURISTA);
                        return (
                          <div key={t.uid} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                            <p className="text-xs font-bold text-white">{t.nombre}</p>
                            <p className="text-[11px] text-amber-300">
                              {rt.actual.titulo} · {t.xpTurista} XP ({t.checkinsNodos.length} nodos)
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-emerald-400">
                    Auditoría de Operaciones en Tiempo Real
                  </h3>
                  <div className="mt-2 space-y-2">
                    {operaciones.slice(0, 4).map((op) => (
                      <div key={op.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs">
                        <div>
                          <span className="font-bold text-cyan-300">{op.codigo}</span> · {op.comercioNombre}
                          <span className="block text-[11px] text-slate-400">{formatCOP(op.valorTotalCop)} ({op.estado})</span>
                        </div>
                        {op.estado !== 'completada' && (
                          <button
                            type="button"
                            onClick={() => {
                              cambiarEstadoReserva(op.id, 'completada');
                              avisar(`Operación ${op.codigo} auditada y liquidada`);
                            }}
                            className="rounded bg-emerald-500 px-2 py-1 text-[10px] font-bold text-slate-950"
                          >
                            Liquidar
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 1: PERFILES Y PROVISIÓN DE SERVICIOS POR PROPIEDAD */}
        {tab === 'perfiles' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Lista de propiedades y comercios vinculados */}
            <aside className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 lg:col-span-4">
              <div className="mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Propiedades y Afiliados ({parcelasFiltradas.length})
                </label>
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar P-01, comercio o titular..."
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
                {parcelasFiltradas.map((p) => {
                  const perf = estado.perfiles.find((x) => x.parcelaId === p.id);
                  const seleccionada = perfilActivo?.parcelaId === p.id;
                  const activosCount = perf
                    ? Object.values(perf.serviciosPublicos).filter((v) => v === 'activo').length
                    : 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setParcelaId(p.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        seleccionada
                          ? 'border-emerald-400 bg-emerald-950/30'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-bold text-cyan-300">
                          {p.id}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-400">
                          {activosCount}/5 servicios ON
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-white">
                        {perf?.titularNombre || p.nombreLote}
                      </p>
                      <p className="text-[11px] text-slate-400">{p.sector}</p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Perfil detallado y panel de provisión Superadmin */}
            {perfilActivo && (
              <section className="space-y-6 lg:col-span-8">
                {/* Tarjeta de identidad del perfil */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="rounded bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                        PERFIL DE AFILIADO · {perfilActivo.parcelaId}
                      </span>
                      <h2 className="mt-2 text-lg font-bold text-white">
                        {perfilActivo.titularNombre}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {parcelaActual?.sector} · NIT/CC: {perfilActivo.documentoONit} · Tel: {perfilActivo.telefono}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2 text-right">
                      <span className="block text-[11px] text-emerald-300">
                        Facturación Mensual Provisionada
                      </span>
                      <span className="text-lg font-extrabold text-white">
                        {formatCOP(totalMensualPerfil)}
                      </span>
                    </div>
                  </div>

                  {/* Datos editables del titular y membresía */}
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-[11px] text-slate-400">Nombre Titular / Comercio</label>
                      <input
                        type="text"
                        value={perfilActivo.titularNombre}
                        onChange={(e) =>
                          actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                            ...prev,
                            titularNombre: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400">Membresía Asignada</label>
                      <select
                        value={perfilActivo.membresiaId}
                        onChange={(e) =>
                          actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                            ...prev,
                            membresiaId: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs"
                      >
                        {estado.membresias.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nombre} ({formatCOP(m.precioMensual)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400">Estado de Cuenta</label>
                      <select
                        value={perfilActivo.estadoCuenta}
                        onChange={(e) =>
                          actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                            ...prev,
                            estadoCuenta: e.target.value as PerfilAfiliadoCiudadela['estadoCuenta'],
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs"
                      >
                        <option value="al_dia">Al Día</option>
                        <option value="cortesia">Cortesía / Fundador</option>
                        <option value="mora">En Mora</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Interruptores de Servicios Públicos y Telecomunicaciones */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                  <h3 className="text-sm font-bold text-emerald-400">
                    Provisión de Servicios Públicos, Conectividad y Saneamiento
                  </h3>
                  <p className="text-xs text-slate-400">
                    Activa, suspende o ajusta la capacidad técnica suministrada directamente a {perfilActivo.parcelaId}.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {estado.infraestructura.map((srv) => {
                      const estadoActual = perfilActivo.serviciosPublicos[srv.id];
                      return (
                        <div
                          key={srv.id}
                          className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-white">{srv.nombre}</p>
                              <p className="text-[11px] text-slate-400">
                                Tarifa: {formatCOP(srv.tarifaBaseMensual)}/mes
                              </p>
                            </div>
                            <select
                              value={estadoActual}
                              onChange={(e) =>
                                toggleServicioPublico(
                                  srv.id,
                                  e.target.value as EstadoServicioLote
                                )
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                estadoActual === 'activo'
                                  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                                  : estadoActual === 'pendiente'
                                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                                    : 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              <option value="activo">ACTIVO</option>
                              <option value="pendiente">PENDIENTE</option>
                              <option value="suspendido">SUSPENDIDO</option>
                            </select>
                          </div>

                          {/* Parámetros técnicos específicos */}
                          {srv.id === 'internet' && (
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
                              <span className="text-slate-400">Ancho de banda Fibra:</span>
                              <select
                                value={perfilActivo.velocidadInternetMbps}
                                onChange={(e) =>
                                  actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                                    ...prev,
                                    velocidadInternetMbps: Number(e.target.value),
                                  }))
                                }
                                className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-cyan-300"
                              >
                                <option value={100}>100 Mbps Simétricos</option>
                                <option value={300}>300 Mbps Simétricos</option>
                                <option value={600}>600 Mbps Dedicado</option>
                                <option value={1000}>1 Gbps Empresarial</option>
                              </select>
                            </div>
                          )}

                          {srv.id === 'cable_tv' && (
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
                              <span className="text-slate-400">Paquete Televisión:</span>
                              <select
                                value={perfilActivo.planCable}
                                onChange={(e) =>
                                  actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                                    ...prev,
                                    planCable: e.target.value as PerfilAfiliadoCiudadela['planCable'],
                                  }))
                                }
                                className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-cyan-300"
                              >
                                <option value="Sin TV">Sin TV</option>
                                <option value="Básico HD">Básico HD (85 canales)</option>
                                <option value="Comercial Deportes & Turismo">Comercial Deportes & Turismo</option>
                              </select>
                            </div>
                          )}

                          {srv.id === 'basuras' && (
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
                              <span className="text-slate-400">Frecuencia Aseo:</span>
                              <select
                                value={perfilActivo.frecuenciaBasuras}
                                onChange={(e) =>
                                  actualizarPerfil(perfilActivo.parcelaId, (prev) => ({
                                    ...prev,
                                    frecuenciaBasuras: e.target.value as PerfilAfiliadoCiudadela['frecuenciaBasuras'],
                                  }))
                                }
                                className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-cyan-300"
                              >
                                <option value="3 veces/semana">3 veces / semana</option>
                                <option value="Diaria">Diaria Nocturna</option>
                                <option value="Especial Gastronomía">Especial Gastronomía</option>
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Servicios del Catálogo Provisionados al Perfil */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                  <h3 className="text-sm font-bold text-amber-400">
                    Servicios Adicionales del Catálogo Asignados al Perfil
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {estado.catalogoExtras.map((extra) => {
                      const asignado = perfilActivo.catalogoContratadoIds.includes(extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => toggleExtraCatalogo(extra.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            asignado
                              ? 'border-amber-400 bg-amber-500/15'
                              : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase text-cyan-300">
                              {extra.categoria}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {formatCOP(extra.precioMensual)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-white">{extra.nombre}</p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{extra.descripcion}</p>
                          <span
                            className={`mt-2 inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                              asignado
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {asignado ? 'PROVISIONADO EN PERFIL' : '+ ASIGNAR AL PERFIL'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: REDES MAESTRAS DE LA CIUDADELA */}
        {tab === 'infraestructura' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {estado.infraestructura.map((srv) => (
              <div
                key={srv.id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-cyan-400">
                    {srv.proveedor}
                  </span>
                  <select
                    value={srv.estado}
                    onChange={(e) =>
                      actualizarInfraestructura(srv.id, {
                        estado: e.target.value as EstadoInfraestructura,
                      })
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      srv.estado === 'operativo'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : srv.estado === 'mantenimiento'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    <option value="operativo">OPERATIVO</option>
                    <option value="mantenimiento">MANTENIMIENTO</option>
                    <option value="alerta">ALERTA</option>
                  </select>
                </div>

                <h3 className="mt-2 text-base font-bold text-white">{srv.nombre}</h3>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <label className="flex justify-between text-slate-400">
                      <span>Cobertura en Ciudadela</span>
                      <span className="font-bold text-white">{srv.coberturaPorcentaje}%</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={srv.coberturaPorcentaje}
                      onChange={(e) =>
                        actualizarInfraestructura(srv.id, {
                          coberturaPorcentaje: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full accent-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400">Tarifa Base Mensual (COP)</label>
                    <input
                      type="number"
                      value={srv.tarifaBaseMensual}
                      onChange={(e) =>
                        actualizarInfraestructura(srv.id, {
                          tarifaBaseMensual: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400">Bitácora Operativa</label>
                    <textarea
                      rows={2}
                      value={srv.observacion}
                      onChange={(e) =>
                        actualizarInfraestructura(srv.id, {
                          observacion: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: MEMBRESÍAS PARA VINCULADOS */}
        {tab === 'membresias' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8">
              {estado.membresias.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                      {plan.nivel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        actualizarMembresia(plan.id, { activo: !plan.activo })
                      }
                      className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                        plan.activo
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {plan.activo ? 'Activa' : 'Pausada'}
                    </button>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-white">{plan.nombre}</h3>
                  <p className="mt-1 text-xl font-extrabold text-emerald-400">
                    {formatCOP(plan.precioMensual)}
                    <span className="text-xs font-normal text-slate-400"> / mes</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    Split Portal: {plan.comisionPortalPorcentaje}% · Aliado:{' '}
                    {100 - plan.comisionPortalPorcentaje}%
                  </p>
                  <ul className="mt-3 space-y-1 text-xs text-slate-300">
                    {plan.incluye.map((inc, i) => (
                      <li key={i}>• {inc}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCrearMembresia}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-4"
            >
              <h3 className="text-sm font-bold text-amber-400">
                Crear Nueva Membresía
              </h3>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <label className="text-slate-400">Nombre del Plan</label>
                  <input
                    type="text"
                    required
                    value={nuevoPlanNombre}
                    onChange={(e) => setNuevoPlanNombre(e.target.value)}
                    placeholder="Ej. Membresía Galería & Café"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Precio Mensual (COP)</label>
                  <input
                    type="number"
                    value={nuevoPlanPrecio}
                    onChange={(e) => setNuevoPlanPrecio(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Comisión Portal (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={nuevoPlanComision}
                    onChange={(e) => setNuevoPlanComision(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Beneficios (separados por coma)</label>
                  <textarea
                    rows={3}
                    value={nuevoPlanIncluye}
                    onChange={(e) => setNuevoPlanIncluye(e.target.value)}
                    placeholder="Fibra 300 Mbps, Pin 3D, Cobros NFC"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500 py-2 font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Publicar Membresía
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: CATÁLOGO DE SERVICIOS */}
        {tab === 'catalogo' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8">
              {estado.catalogoExtras.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                    {srv.categoria}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">{srv.nombre}</h3>
                  <p className="mt-1 text-xs text-slate-400">{srv.descripcion}</p>
                  <p className="mt-3 text-sm font-extrabold text-amber-400">
                    {formatCOP(srv.precioMensual)} / mes
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCrearServicioCatalogo}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-4"
            >
              <h3 className="text-sm font-bold text-cyan-400">
                Agregar Servicio al Catálogo
              </h3>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <label className="text-slate-400">Nombre del Servicio</label>
                  <input
                    type="text"
                    required
                    value={nuevoSrvNombre}
                    onChange={(e) => setNuevoSrvNombre(e.target.value)}
                    placeholder="Ej. Seguridad Monitoreo CCTV 24/7"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Categoría</label>
                  <select
                    value={nuevoSrvCat}
                    onChange={(e) => setNuevoSrvCat(e.target.value as typeof nuevoSrvCat)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value="Conectividad">Conectividad</option>
                    <option value="Saneamiento">Saneamiento</option>
                    <option value="Visibilidad">Visibilidad</option>
                    <option value="Logistica">Logística</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400">Tarifa Mensual (COP)</label>
                  <input
                    type="number"
                    value={nuevoSrvPrecio}
                    onChange={(e) => setNuevoSrvPrecio(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Descripción</label>
                  <textarea
                    rows={3}
                    value={nuevoSrvDesc}
                    onChange={(e) => setNuevoSrvDesc(e.target.value)}
                    placeholder="Detalle del servicio provisionado..."
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-cyan-500 py-2 font-bold text-slate-950 hover:bg-cyan-400"
                >
                  Agregar al Catálogo
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 5: ACTIVAR / DESACTIVAR FUNCIONALIDADES PARA COMERCIOS Y TURISTAS */}
        {tab === 'funcionalidades' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {(['comercios', 'turistas'] as const).map((audiencia) => {
              const lista = (estado.funcionalidades ?? FUNCIONALIDADES_INICIALES).filter(
                (f) => f.audiencia === audiencia
              );
              return (
                <section
                  key={audiencia}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-white">
                        {audiencia === 'comercios'
                          ? 'Servicios y Funcionalidades · Comercios Aliados'
                          : 'Servicios y Funcionalidades · Turistas'}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {audiencia === 'comercios'
                          ? 'Habilita o pausa módulos operativos para los comercios aliados.'
                          : 'Habilita o pausa herramientas de experiencia para visitantes en el portal.'}
                      </p>
                    </div>
                    <span className="rounded bg-slate-800 px-2.5 py-1 text-xs font-bold text-amber-300">
                      {lista.filter((f) => f.activo).length}/{lista.length} ON
                    </span>
                  </div>

                  <div className="space-y-3">
                    {lista.map((func) => (
                      <div
                        key={func.id}
                        className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/75 p-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{func.nombre}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{func.descripcion}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            toggleFuncionalidad(func.id);
                            avisar(
                              `${func.nombre}: ${func.activo ? 'DESACTIVADA' : 'ACTIVADA'}`
                            );
                          }}
                          className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                            func.activo
                              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                              : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {func.activo ? 'Activo' : 'Desactivado'}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
        <div className="mt-8">
          <PanelAprobacionesComercio superadminEmail={SUPERADMIN_EMAIL} />
        <PanelLedCanal247 />
        </div>
      
        <section className="space-y-6 rounded-2xl border border-amber-500/40 bg-slate-900/75 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded bg-amber-500 px-2 py-0.5 text-[11px] font-black text-slate-950">CONTABILIDAD GENERAL 10% &amp; GOBERNANZA DE COMERCIOS</span>
              <h2 className="mt-1 text-lg font-extrabold text-white">Recaudo Neto Superadmin (Split 10%): {formatCopSuper(ingresoReservas10 + totalComision10Pos)}</h2>
              <p className="text-xs text-slate-400">Reservas ({formatCopSuper(ingresoReservas10)}) + Facturas POS ({formatCopSuper(totalComision10Pos)}).</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {avisoSuper && <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">{avisoSuper}</span>}
              <form onSubmit={handleGuardarPerfilSuper} className="flex items-center gap-2 text-xs">
                <input type="text" value={nombreSuperAdmin} onChange={(e) => setNombreSuperAdmin(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                <button type="submit" className="rounded-lg bg-amber-400 px-3.5 py-2 font-black text-slate-950">Guardar Perfil</button>
              </form>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleGuardarComercioSuper} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs lg:col-span-6">
              <h3 className="text-sm font-bold text-cyan-400">Editar, Ocultar o Eliminar Comercio (33 Nodos)</h3>
              <select value={nodoEditId} onChange={(e) => setNodoEditId(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-bold text-amber-300">
                {DIRECTORIO_33.map((n) => (<option key={n.id} value={n.id}>#{n.id} - {comercios[n.id]?.nombre || n.nombre} {comercios[n.id]?.visible === false ? '[OCULTO]' : ''}</option>))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={editNombreCom} onChange={(e) => setEditNombreCom(e.target.value)} placeholder="Nombre Comercial" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-bold text-white" />
                <input type="text" value={editRutCom} onChange={(e) => setEditRutCom(e.target.value)} placeholder="RUT / NIT" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
                <input type="text" value={editTelCom} onChange={(e) => setEditTelCom(e.target.value)} placeholder="WhatsApp" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
                <input type="text" value={editDirCom} onChange={(e) => setEditDirCom(e.target.value)} placeholder="Direccion" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="rounded-lg bg-cyan-500 px-4 py-2 font-black text-slate-950">Guardar Cambios Comercio</button>
                <button type="button" onClick={() => { guardarComercio(nodoEditId, { visible: !(comercios[nodoEditId]?.visible ?? true) }); avisarSuper('Visibilidad actualizada'); }} className="rounded-lg border border-amber-400/50 px-3 py-2 font-bold text-amber-300">{comercios[nodoEditId]?.visible === false ? 'Mostrar' : 'Ocultar'}</button>
                <button type="button" onClick={() => { guardarComercio(nodoEditId, { visible: false, eliminado: true }); avisarSuper('Comercio eliminado'); }} className="rounded-lg border border-rose-500/50 px-3 py-2 font-bold text-rose-300">Eliminar</button>
              </div>
            </form>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-emerald-400">Libro Contable POS &middot; Comision 10% Superadmin ({facturas.length})</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const encabezado = ['NumeroFactura', 'Comercio', 'Cliente', 'SubtotalCOP', 'NetoComercio90', 'ComisionSuperadmin10'];
                      const lineas = facturas.map((f) => [
                        f.numeroFactura,
                        '"' + String(f.comercioNombre || '').replace(/"/g, '""') + '"',
                        '"' + String(f.clienteNombre || '').replace(/"/g, '""') + '"',
                        f.subtotalCop,
                        f.netoComercio90,
                        f.comisionSuperadmin10,
                      ].join(','));
                      const csv = [encabezado.join(','), ...lineas].join('\n');
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'contabilidad-comuna13-90-10.csv';
                      a.click();
                    }}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Exportar Libro CSV 90/10
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const filas = ['NodoID,EnlaceFisicoQR_NFC'];
                      for (let i = 1; i <= 33; i++) {
                        filas.push(i + ',https://portalcomuna13.krakendigitalabs.com/?nodo=' + i);
                      }
                      const blob = new Blob([filas.join('\n')], { type: 'text/csv;charset=utf-8;' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'matriz-33-nodos-qr-nfc.csv';
                      a.click();
                    }}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-300 hover:bg-cyan-500/25"
                  >
                    Descargar Matriz 33 QR/NFC
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const filas = ['Serial,SoporteFisico,Perfil,URL_Grabar_NFC_Tools'];
                      for (let i = 1; i <= 33; i++) {
                        filas.push('NFC-' + String(i).padStart(3, '0') + ',Tarjeta Blanca,Mostrador Comercio Nodo #' + i + ',https://portalcomuna13.krakendigitalabs.com/?nodo=' + i + '&tag=mesa');
                      }
                      for (let i = 34; i <= 66; i++) {
                        const n = i - 33;
                        filas.push('NFC-' + String(i).padStart(3, '0') + ',Tarjeta Negra VIP,Embajador / Guia #' + n + ',https://portalcomuna13.krakendigitalabs.com/?nodo=' + n + '&ref=VIP-' + n);
                      }
                      for (let i = 67; i <= 100; i++) {
                        const s = i - 66;
                        filas.push('NFC-' + String(i).padStart(3, '0') + ',Llavero Circulo NFC,Souvenir Viral #' + s + ',https://portalcomuna13.krakendigitalabs.com/?tag=llavero-' + s);
                      }
                      const blob = new Blob([filas.join('\n')], { type: 'text/csv;charset=utf-8;' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'lote-100-tarjetas-y-llaveros-nfc-c13.csv';
                      a.click();
                    }}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25"
                  >
                    Lote 100 NFC (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2 max-h-52 space-y-2 overflow-y-auto">
                {facturas.length === 0 ? (<p className="text-slate-500">Sin facturas POS aun.</p>) : facturas.map((f) => (
                  <div key={f.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                    <div><strong className="text-cyan-300">{f.numeroFactura}</strong> &middot; {f.comercioNombre}<span className="block text-[11px] text-slate-400">Cliente: {f.clienteNombre} &middot; Total: {formatCopSuper(f.subtotalCop)}</span></div>
                    <span className="font-black text-emerald-400">+{formatCopSuper(f.comisionSuperadmin10)} (10%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-bold text-amber-400">Inspeccionar Plano de Propiedad:</span>
          <select value={propPlanoSel} onChange={(e) => setPropPlanoSel(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-bold text-white">
            {Array.from({ length: 25 }, (_, i) => 'P-' + String(i + 1).padStart(2, '0')).map((pid) => (<option key={pid} value={pid}>{pid}</option>))}
          </select>
        </div>
        <section className="rounded-2xl border border-amber-500/40 bg-slate-900/75 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-amber-400">
                Consola de Poderes de Yessy · Servidor de Dios de la Ciudadela
              </h2>
              <p className="text-xs text-slate-300">
                Otorga o revoca en tiempo real facultades sobre funciones, objetos, inventarios, pagos y salas de cada miembro de la ciudadela.
              </p>
            </div>
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
              {PERSONAJES_CIUDADELA.length} Miembros · {PUNTOS_INSTITUCIONALES.length} Hubs Institucionales
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {PERSONAJES_CIUDADELA.map((pj) => {
              const activos = poderesMapa[pj.id] || pj.facultadesIniciales;
              return (
                <div key={pj.id} className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">{pj.nombre}</p>
                      <p className="text-[11px] text-amber-300">{pj.titulo}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">Ubicacion: {pj.ubicacion}</p>
                    </div>
                    {pj.esSupremo && (
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                        PODER SUPREMO
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {CATALOGO_FACULTADES.map((fac) => {
                      const tiene = activos.includes(fac.id);
                      return (
                        <button
                          key={fac.id}
                          type="button"
                          disabled={pj.esSupremo}
                          onClick={() => togglePoderPersonaje(pj.id, fac.id)}
                          className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                            tiene
                              ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                              : 'border-slate-800 bg-slate-900 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {tiene ? '✓ ' : '+ '}
                          {fac.etiqueta}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-cyan-500/40 bg-slate-900/75 p-5">
          <h2 className="text-base font-black uppercase tracking-wider text-cyan-300">Gestor Cloud NFC · 100+ Tarjetas Blancas, Negras VIP y Llaveros</h2>
          <p className="mt-1 text-xs text-slate-300">URL permanente del chip: <code className="text-amber-300">https://portalcomuna13.krakendigitalabs.com/nfc/{serialNfc.toUpperCase()}</code></p>
          <div className="mt-3 grid gap-2 sm:grid-cols-5 text-xs">
            <input value={serialNfc} onChange={(e) => setSerialNfc(e.target.value)} placeholder="C13-001" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-bold text-white" />
            <select value={hwNfc} onChange={(e) => setHwNfc(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"><option value="tarjeta_negra_vip">Tarjeta Negra VIP</option><option value="tarjeta_blanca">Tarjeta Blanca</option><option value="llavero_circular">Llavero Circular</option></select>
            <select value={nodoNfc} onChange={(e) => setNodoNfc(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">{DIRECTORIO_33.map((n) => (<option key={n.id} value={n.id}>Nodo #{n.id} · {n.nombre}</option>))}</select>
            <select value={modoNfc} onChange={(e) => setModoNfc(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"><option value="solo">Solo</option><option value="pareja">En Pareja</option><option value="grupo">En Grupo</option></select>
            <button type="button" onClick={guardarSerialFirestore} className="rounded-lg bg-cyan-500 px-3 py-2 font-black text-slate-950 hover:bg-cyan-400">Guardar en Nube</button>
          </div>
          {msgNfc && <p className="mt-2 text-xs font-bold text-emerald-300">{msgNfc}</p>}
        </section>

        <EstudioPlanoPropiedad propiedadId={propPlanoSel} tituloPropiedad={'Propiedad Oficial ' + propPlanoSel} />

      </main>
    </div>
    </SuperadminGuard>
  );
}
