'use client';

import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';

export interface RangoGamificacion {
  nivel: number;
  titulo: string;
  minPuntos: number;
  maxPuntos: number;
  badgeColor: string;
  beneficio: string;
}

export const RANGOS_TURISTA: RangoGamificacion[] = [
  {
    nivel: 1,
    titulo: 'Simple Turista',
    minPuntos: 0,
    maxPuntos: 249,
    badgeColor: 'text-slate-300 border-slate-600 bg-slate-800/70',
    beneficio: 'Acceso base al mapa interactivo 3D y pasaporte digital QR.',
  },
  {
    nivel: 2,
    titulo: 'Explorador Urbano',
    minPuntos: 250,
    maxPuntos: 699,
    badgeColor: 'text-cyan-300 border-cyan-500/50 bg-cyan-950/60',
    beneficio: '5% de beneficio en cafés de origen y galerías aliadas verificadas.',
  },
  {
    nivel: 3,
    titulo: 'Cronista de la 13',
    minPuntos: 700,
    maxPuntos: 1499,
    badgeColor: 'text-emerald-300 border-emerald-500/50 bg-emerald-950/60',
    beneficio: 'Acceso prioritario a tours de grafiti y miradores panorámicos.',
  },
  {
    nivel: 4,
    titulo: 'Leyenda del Grafiti',
    minPuntos: 1500,
    maxPuntos: 2999,
    badgeColor: 'text-fuchsia-300 border-fuchsia-500/50 bg-fuchsia-950/60',
    beneficio: '15% VIP en experiencias + saludo destacado en pantallas LED Tokio.',
  },
  {
    nivel: 5,
    titulo: 'Dios, Amo y Señor de la 13',
    minPuntos: 3000,
    maxPuntos: 999999,
    badgeColor: 'text-amber-300 border-amber-400 bg-gradient-to-r from-amber-500/30 to-yellow-500/20 shadow-[0_0_25px_rgba(251,191,36,0.45)]',
    beneficio: 'Estatus Supremo: Pase Libre VIP, mención en Drones 3D y 25% de cortesía en aliados.',
  },
];

export const RANGOS_COMERCIO: RangoGamificacion[] = [
  {
    nivel: 1,
    titulo: 'Vitrina Local',
    minPuntos: 0,
    maxPuntos: 399,
    badgeColor: 'text-slate-300 border-slate-600 bg-slate-800/70',
    beneficio: 'Presencia estándar en directorio y ficha digital.',
  },
  {
    nivel: 2,
    titulo: 'Referente del Sector',
    minPuntos: 400,
    maxPuntos: 1199,
    badgeColor: 'text-cyan-300 border-cyan-500/50 bg-cyan-950/60',
    beneficio: 'Sello de Comercio Verificado y botón directo WhatsApp.',
  },
  {
    nivel: 3,
    titulo: 'Icono Comuna 13',
    minPuntos: 1200,
    maxPuntos: 2799,
    badgeColor: 'text-emerald-300 border-emerald-500/50 bg-emerald-950/60',
    beneficio: 'Posicionamiento destacado en rutas turísticas y panel analítico.',
  },
  {
    nivel: 4,
    titulo: 'Embajador Cultural',
    minPuntos: 2800,
    maxPuntos: 4999,
    badgeColor: 'text-fuchsia-300 border-fuchsia-500/50 bg-fuchsia-950/60',
    beneficio: 'Rotación en pantallas LED Tokio 24/7 y prioridad en búsquedas.',
  },
  {
    nivel: 5,
    titulo: 'Eminencia Mundial',
    minPuntos: 5000,
    maxPuntos: 999999,
    badgeColor: 'text-amber-300 border-amber-400 bg-gradient-to-r from-amber-500/30 to-yellow-500/20 shadow-[0_0_25px_rgba(251,191,36,0.45)]',
    beneficio: 'Máxima distinción global: Corona Dorada 3D, prioridad #1 y campaña en Metrocable/Drones.',
  },
];

export function calcularNivel(puntos: number, tabla: RangoGamificacion[]) {
  const actual =
    [...tabla].reverse().find((r) => puntos >= r.minPuntos) || tabla[0];
  const siguiente = tabla.find((r) => r.nivel === actual.nivel + 1) || null;
  const progreso = siguiente
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((puntos - actual.minPuntos) /
              (siguiente.minPuntos - actual.minPuntos)) *
              100
          )
        )
      )
    : 100;
  return { actual, siguiente, progreso };
}

export type EstadoOperacionReserva = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface OperacionReservaReal {
  id: string;
  codigo: string;
  turistaUid: string;
  turistaNombre: string;
  turistaEmail: string;
  usuarioEmail: string;
  nodoId: number;
  comercioNombre: string;
  experiencia: string;
  fecha: string;
  personas: number;
  valorTotalCop: number;
  comisionPortalCop: number; // 10%
  netoComercioCop: number; // 90%
  estado: EstadoOperacionReserva;
  creadoEn: string;
}

export interface PerfilGamificadoUsuario {
  uid: string;
  nombre: string;
  email: string;
  xpTurista: number;
  checkinsNodos: number[];
  misionesCompletadas: string[];
}

export interface MetricaComercioGamificado {
  nodoId: number;
  nombre: string;
  categoria: string;
  puntosReputacion: number;
  ventasCerradasCop: number;
  reservasCompletadas: number;
  visitasCheckin: number;
  activoEnPortal: boolean;
}

const STORAGE_OPERACIONES = 'pc13_operaciones_reales_v2';
const STORAGE_PERFILES_XP = 'pc13_perfiles_xp_v2';
const STORAGE_COMERCIOS_GAM = 'pc13_comercios_gam_v2';
const EVENTO_SYNC = 'pc13-operaciones-sync-v2';

const OPERACIONES_SEED: OperacionReservaReal[] = [
  {
    id: 'op-seed-1',
    codigo: 'C13-8421',
    turistaUid: 'demo-turista-1',
    turistaNombre: 'Camila Restrepo',
    turistaEmail: 'camila.viajera@gmail.com',
    usuarioEmail: 'camila.viajera@gmail.com',
    nodoId: 1,
    comercioNombre: DIRECTORIO_33[0]?.nombre || 'Escaleras Eléctricas · Nodo 01',
    experiencia: 'Tour Grafiti & Historia Viva + Café de Origen',
    fecha: '2026-12-16',
    personas: 2,
    valorTotalCop: 140000,
    comisionPortalCop: 14000,
    netoComercioCop: 126000,
    estado: 'completada',
    creadoEn: '2026-12-14T15:30:00.000Z',
  },
  {
    id: 'op-seed-2',
    codigo: 'C13-9104',
    turistaUid: 'demo-turista-2',
    turistaNombre: 'Lucas Meyer',
    turistaEmail: 'lucas.berlin@outlook.com',
    usuarioEmail: 'lucas.berlin@outlook.com',
    nodoId: 3,
    comercioNombre: DIRECTORIO_33[2]?.nombre || 'Mirador Arte Urbano · Nodo 03',
    experiencia: 'Experiencia Gastronómica & Mirador Sunset',
    fecha: '2026-12-17',
    personas: 3,
    valorTotalCop: 210000,
    comisionPortalCop: 21000,
    netoComercioCop: 189000,
    estado: 'confirmada',
    creadoEn: '2026-12-15T10:15:00.000Z',
  },
];

function generarComerciosGamSeed(): MetricaComercioGamificado[] {
  return DIRECTORIO_33.map((n, idx) => {
    const puntosBase =
      idx === 0 ? 5250 : idx === 1 ? 3100 : idx === 2 ? 1650 : 450 + ((idx * 190) % 2400);
    return {
      nodoId: n.id,
      nombre: n.nombre,
      categoria: n.categoria,
      puntosReputacion: puntosBase,
      ventasCerradasCop: puntosBase * 420,
      reservasCompletadas: Math.max(2, Math.floor(puntosBase / 140)),
      visitasCheckin: Math.max(8, Math.floor(puntosBase / 35)),
      activoEnPortal: true,
    };
  });
}

function leerLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function guardarLS<T>(key: string, val: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new Event(EVENTO_SYNC));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function useEcosistemaRealComuna13() {
  const [operaciones, setOperaciones] = useState<OperacionReservaReal[]>(OPERACIONES_SEED);
  const [perfilesXp, setPerfilesXp] = useState<Record<string, PerfilGamificadoUsuario>>({});
  const [comerciosGam, setComerciosGam] = useState<MetricaComercioGamificado[]>(
    generarComerciosGamSeed
  );

  useEffect(() => {
    const cargarTodo = () => {
      setOperaciones(leerLS(STORAGE_OPERACIONES, OPERACIONES_SEED));
      setPerfilesXp(leerLS(STORAGE_PERFILES_XP, {}));
      setComerciosGam(leerLS(STORAGE_COMERCIOS_GAM, generarComerciosGamSeed()));
    };
    cargarTodo();

    window.addEventListener(EVENTO_SYNC, cargarTodo);
    window.addEventListener('storage', cargarTodo);

    // Escucha en tiempo real de reservas_experiencias en Firestore
    let unsubReservas: (() => void) | null = null;
    try {
      const q = query(collection(db, 'reservas_experiencias'));
      unsubReservas = onSnapshot(
        q,
        (snap) => {
          if (!snap.empty) {
            const remotas: OperacionReservaReal[] = snap.docs.map((d) => {
              const raw = d.data() as Partial<OperacionReservaReal>;
              const total = Number(raw.valorTotalCop) || 120000;
              return {
                id: d.id,
                codigo: raw.codigo || `C13-${d.id.slice(0, 4).toUpperCase()}`,
                turistaUid: raw.turistaUid || 'visitante',
                turistaNombre: raw.turistaNombre || 'Visitante C13',
                turistaEmail: raw.turistaEmail || raw.usuarioEmail || '',
                usuarioEmail: raw.usuarioEmail || raw.turistaEmail || '',
                nodoId: Number(raw.nodoId) || 1,
                comercioNombre: raw.comercioNombre || `Nodo #${raw.nodoId || 1}`,
                experiencia: raw.experiencia || 'Experiencia Comuna 13',
                fecha: raw.fecha || '2026-12-16',
                personas: Number(raw.personas) || 1,
                valorTotalCop: total,
                comisionPortalCop: Number(raw.comisionPortalCop) || Math.round(total * 0.1),
                netoComercioCop: Number(raw.netoComercioCop) || Math.round(total * 0.9),
                estado: (raw.estado as EstadoOperacionReserva) || 'pendiente',
                creadoEn: raw.creadoEn || new Date().toISOString(),
              };
            });
            setOperaciones((prev) => {
              const codigosRemotos = new Set(remotas.map((r) => r.codigo));
              const localesUnicas = prev.filter((p) => !codigosRemotos.has(p.codigo));
              const merged = [...remotas, ...localesUnicas].sort((a, b) =>
                b.creadoEn.localeCompare(a.creadoEn)
              );
              guardarLS(STORAGE_OPERACIONES, merged);
              return merged;
            });
          }
        },
        () => {
          // Fallback silencioso si no hay sesión activa aún
        }
      );
    } catch {
      // Fallback local
    }

    return () => {
      window.removeEventListener(EVENTO_SYNC, cargarTodo);
      window.removeEventListener('storage', cargarTodo);
      if (unsubReservas) unsubReservas();
    };
  }, []);

  const obtenerPerfilTurista = (
    uid: string,
    nombre: string,
    email: string
  ): PerfilGamificadoUsuario => {
    return (
      perfilesXp[uid] || {
        uid,
        nombre: nombre || 'Visitante Comuna 13',
        email: email || '',
        xpTurista: 320,
        checkinsNodos: [1],
        misionesCompletadas: ['pasaporte_activado'],
      }
    );
  };

  const sumarXpTurista = (
    uid: string,
    nombre: string,
    email: string,
    xpGanada: number,
    nodoCheckin?: number,
    misionId?: string
  ) => {
    const actual = obtenerPerfilTurista(uid, nombre, email);
    const nuevosCheckins =
      nodoCheckin && !actual.checkinsNodos.includes(nodoCheckin)
        ? [...actual.checkinsNodos, nodoCheckin]
        : actual.checkinsNodos;
    const nuevasMisiones =
      misionId && !actual.misionesCompletadas.includes(misionId)
        ? [...actual.misionesCompletadas, misionId]
        : actual.misionesCompletadas;

    const actualizado: PerfilGamificadoUsuario = {
      ...actual,
      nombre: nombre || actual.nombre,
      email: email || actual.email,
      xpTurista: Math.max(0, actual.xpTurista + xpGanada),
      checkinsNodos: nuevosCheckins,
      misionesCompletadas: nuevasMisiones,
    };
    const next = { ...perfilesXp, [uid]: actualizado };
    setPerfilesXp(next);
    guardarLS(STORAGE_PERFILES_XP, next);

    setDoc(doc(db, 'gamificacion_ecosistema', `turista_${uid}`), actualizado, {
      merge: true,
    }).catch(() => {});
  };

  const ajustarPuntosComercio = (
    nodoId: number,
    deltaPuntos: number,
    deltaVentasCop = 0,
    deltaReservas = 0,
    deltaCheckin = 0
  ) => {
    const next = comerciosGam.map((c) =>
      c.nodoId === nodoId
        ? {
            ...c,
            puntosReputacion: Math.max(0, c.puntosReputacion + deltaPuntos),
            ventasCerradasCop: Math.max(0, c.ventasCerradasCop + deltaVentasCop),
            reservasCompletadas: Math.max(0, c.reservasCompletadas + deltaReservas),
            visitasCheckin: Math.max(0, c.visitasCheckin + deltaCheckin),
          }
        : c
    );
    setComerciosGam(next);
    guardarLS(STORAGE_COMERCIOS_GAM, next);

    const updatedItem = next.find((c) => c.nodoId === nodoId);
    if (updatedItem) {
      setDoc(
        doc(db, 'gamificacion_ecosistema', `comercio_${nodoId}`),
        updatedItem,
        { merge: true }
      ).catch(() => {});
    }
  };

  const crearReservaReal = async (payload: {
    turistaUid: string;
    turistaNombre: string;
    turistaEmail: string;
    nodoId: number;
    experiencia: string;
    fecha: string;
    personas: number;
    valorTotalCop: number;
  }) => {
    const nodo = DIRECTORIO_33.find((n) => n.id === payload.nodoId);
    const comision = Math.round(payload.valorTotalCop * 0.1);
    const neto = payload.valorTotalCop - comision;
    const nuevaOp: OperacionReservaReal = {
      id: `op-${Date.now()}`,
      codigo: `C13-${Math.floor(1000 + Math.random() * 9000)}`,
      turistaUid: payload.turistaUid,
      turistaNombre: payload.turistaNombre,
      turistaEmail: payload.turistaEmail,
      usuarioEmail: payload.turistaEmail,
      nodoId: payload.nodoId,
      comercioNombre: nodo?.nombre || `Nodo #${payload.nodoId}`,
      experiencia: payload.experiencia,
      fecha: payload.fecha,
      personas: payload.personas,
      valorTotalCop: payload.valorTotalCop,
      comisionPortalCop: comision,
      netoComercioCop: neto,
      estado: 'pendiente',
      creadoEn: new Date().toISOString(),
    };

    const nextOps = [nuevaOp, ...operaciones];
    setOperaciones(nextOps);
    guardarLS(STORAGE_OPERACIONES, nextOps);

    sumarXpTurista(
      payload.turistaUid,
      payload.turistaNombre,
      payload.turistaEmail,
      180,
      undefined,
      `reserva_${nuevaOp.codigo}`
    );
    ajustarPuntosComercio(payload.nodoId, 80, 0, 0, 0);

    try {
      await addDoc(collection(db, 'reservas_experiencias'), {
        ...nuevaOp,
        serverCreatedAt: serverTimestamp(),
      });
    } catch {
      // Mantiene sincronización local
    }

    return nuevaOp;
  };

  const cambiarEstadoReserva = async (
    opId: string,
    nuevoEstado: EstadoOperacionReserva
  ) => {
    const target = operaciones.find((o) => o.id === opId);
    if (!target) return;

    const nextOps = operaciones.map((o) =>
      o.id === opId ? { ...o, estado: nuevoEstado } : o
    );
    setOperaciones(nextOps);
    guardarLS(STORAGE_OPERACIONES, nextOps);

    if (nuevoEstado === 'completada' && target.estado !== 'completada') {
      ajustarPuntosComercio(target.nodoId, 350, target.valorTotalCop, 1, 1);
      sumarXpTurista(
        target.turistaUid,
        target.turistaNombre,
        target.turistaEmail,
        320,
        target.nodoId,
        `completada_${target.codigo}`
      );

      // Registrar transacción oficial Split 90/10 cumpliendo firestore.rules
      try {
        await addDoc(collection(db, 'transacciones'), {
          codigoReserva: target.codigo,
          nodoId: target.nodoId,
          comercioNombre: target.comercioNombre,
          turistaEmail: target.turistaEmail,
          subtotal: target.valorTotalCop,
          netoComercio90: target.netoComercioCop,
          comisionPlataforma10: target.comisionPortalCop,
          creadoEn: serverTimestamp(),
        });
      } catch {
        // Ignorar si ya existe o no hay red
      }
    }

    try {
      await updateDoc(doc(db, 'reservas_experiencias', opId), {
        estado: nuevoEstado,
      });
    } catch {
      // Ignorar si es documento seed local
    }
  };

  return {
    operaciones,
    perfilesXp,
    comerciosGam,
    obtenerPerfilTurista,
    sumarXpTurista,
    ajustarPuntosComercio,
    crearReservaReal,
    cambiarEstadoReserva,
  };
}
