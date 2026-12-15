'use client';

import { useEffect, useState } from 'react';
import { DIRECTORIO_33 } from './directorio33';

export type TipoUnidadMultimedia = 'letrero_led' | 'pantalla_247';
export type Anclaje3D = 'fachada_frontal' | 'azotea_techo' | 'lateral_izquierdo' | 'lateral_derecho' | 'voladizo_calle' | 'totem_suelo';
export type EstadoPagoMultimedia = 'pagado' | 'pendiente' | 'vencido';

export interface UnidadMultimediaCiudadela {
  id: string;
  parcelaId: string;
  nodoId?: number | null;
  comercioNombre: string;
  tipo: TipoUnidadMultimedia;
  textoMarquesina?: string;
  streamUrlOrAnimacion?: string;
  anclaje: Anclaje3D;
  posicion3D: { x: number; y: number; z: number };
  rotacion: { x: number; y: number; z: number };
  escala: { ancho: number; alto: number };
  encendido: boolean;
  planActivo: boolean;
  estadoPago: EstadoPagoMultimedia;
  tarifaMensualCop: number;
  fechaVencimiento: string;
  creadoEn: string;
}

export type TipoMedioCanal = 'video' | 'url' | 'animacion';
export type EstiloAnimacionCanal = 'ondas_neon' | 'escaleras_pulso' | 'ruta_33_nodos';

export interface MensajeLedProgramado {
  id: string;
  texto: string;
  franjaHoraria: string;
  activo: boolean;
}

export interface LetreroLedComercio {
  id: string;
  parcelaId: string;
  nodoId: number | null;
  nombreComercio: string;
  encendido: boolean;
  colorNeon: string;
  velocidadMarquesina: 'lenta' | 'media' | 'rapida';
  rotacionSegundos: number;
  mensajes: MensajeLedProgramado[];
  planActivo: boolean;
  estadoPago: EstadoPagoMultimedia;
  tarifaMensualCop: number;
  fechaVencimiento: string;
}

export interface ProgramaCanal247 {
  id: string;
  titulo: string;
  tipo: TipoMedioCanal;
  urlOrSrc: string;
  animacion: EstiloAnimacionCanal;
  duracionMinutos: number;
  horario247: string;
  activo: boolean;
}

export interface EstadoMultimediaLedCiudadela {
  letreros: LetreroLedComercio[];
  canal247: {
    encendido247: boolean;
    tituloCanal: string;
    reproduccionAutomatica: boolean;
    programacion: ProgramaCanal247[];
    programaActivoId: string;
  };
}

const STORAGE_KEY = 'portal_c13_led_multimedia_v1';
const EVENT_NAME = 'portal_c13_led_multimedia_updated';

export const PROGRAMACION_CANAL_INICIAL: ProgramaCanal247[] = [
  {
    id: 'prog-escaleras-live',
    titulo: 'Escaleras Electricas & Ritmo Urbano 24/7',
    tipo: 'animacion',
    urlOrSrc: '',
    animacion: 'escaleras_pulso',
    duracionMinutos: 60,
    horario247: '00:00 - 24:00 · Continuo',
    activo: true,
  },
  {
    id: 'prog-ruta-33',
    titulo: 'Recorrido Visual · 33 Nodos Comuna 13',
    tipo: 'animacion',
    urlOrSrc: '',
    animacion: 'ruta_33_nodos',
    duracionMinutos: 45,
    horario247: '06:00 - 22:00 · Bucle',
    activo: true,
  },
  {
    id: 'prog-video-showcase',
    titulo: 'Showcase Video / Transmision Externa',
    tipo: 'video',
    urlOrSrc: '',
    animacion: 'ondas_neon',
    duracionMinutos: 30,
    horario247: '24/7 Bajo demanda',
    activo: true,
  },
];

export function generarEstadoMultimediaLedInicial(): EstadoMultimediaLedCiudadela {
  const baseNodos = DIRECTORIO_33.slice(0, 8);
  const letreros: LetreroLedComercio[] = baseNodos.map((nodo, idx) => ({
    id: `led-nodo-${nodo.id}`,
    parcelaId: `P-${String(idx + 1).padStart(2, '0')}`,
    nodoId: nodo.id,
    nombreComercio: nodo.nombre,
    encendido: true,
    colorNeon: idx % 2 === 0 ? '#22d3ee' : '#f59e0b',
    velocidadMarquesina: idx % 3 === 0 ? 'media' : 'lenta',
    rotacionSegundos: 6,
    planActivo: true,
    estadoPago: 'pagado',
    tarifaMensualCop: 150000,
    fechaVencimiento: '2025-12-31',
    mensajes: [
      {
        id: `msg-${nodo.id}-1`,
        texto: `${nodo.nombre} · Bienvenidos a Comuna 13`,
        franjaHoraria: 'Todo el dia',
        activo: true,
      },
      {
        id: `msg-${nodo.id}-2`,
        texto: `${nodo.categoria} · ${nodo.horario}`,
        franjaHoraria: 'Horario comercial',
        activo: true,
      },
    ],
  }));

  return {
    letreros,
    canal247: {
      encendido247: true,
      tituloCanal: 'Canal Ciudadela C13 · 24/7',
      reproduccionAutomatica: true,
      programacion: PROGRAMACION_CANAL_INICIAL,
      programaActivoId: PROGRAMACION_CANAL_INICIAL[0].id,
    },
  };
}

export function cargarMultimediaLed(): EstadoMultimediaLedCiudadela {
  if (typeof window === 'undefined') return generarEstadoMultimediaLedInicial();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = generarEstadoMultimediaLedInicial();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw) as EstadoMultimediaLedCiudadela;
    if (!parsed?.letreros || !parsed?.canal247) {
      return generarEstadoMultimediaLedInicial();
    }
    return parsed;
  } catch {
    return generarEstadoMultimediaLedInicial();
  }
}

export function guardarMultimediaLed(data: EstadoMultimediaLedCiudadela): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function useMultimediaLedCiudadela() {
  const [estado, setEstado] = useState<EstadoMultimediaLedCiudadela>(() =>
    generarEstadoMultimediaLedInicial()
  );

  useEffect(() => {
    setEstado(cargarMultimediaLed());
    const sync = () => setEstado(cargarMultimediaLed());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const actualizarLetrero = (
    id: string,
    patch: Partial<LetreroLedComercio>
  ) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        letreros: prev.letreros.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const agregarMensajeLed = (
    letreroId: string,
    texto: string,
    franjaHoraria = 'Programado'
  ) => {
    const limpio = texto.trim();
    if (!limpio) return;
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        letreros: prev.letreros.map((l) => {
          if (l.id !== letreroId) return l;
          const nuevoMsg: MensajeLedProgramado = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            texto: limpio,
            franjaHoraria,
            activo: true,
          };
          return { ...l, mensajes: [...l.mensajes, nuevoMsg] };
        }),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const toggleMensajeLed = (letreroId: string, mensajeId: string) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        letreros: prev.letreros.map((l) => {
          if (l.id !== letreroId) return l;
          return {
            ...l,
            mensajes: l.mensajes.map((m) =>
              m.id === mensajeId ? { ...m, activo: !m.activo } : m
            ),
          };
        }),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const eliminarMensajeLed = (letreroId: string, mensajeId: string) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        letreros: prev.letreros.map((l) => {
          if (l.id !== letreroId) return l;
          return {
            ...l,
            mensajes: l.mensajes.filter((m) => m.id !== mensajeId),
          };
        }),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const actualizarCanal247 = (
    patch: Partial<EstadoMultimediaLedCiudadela['canal247']>
  ) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        canal247: { ...prev.canal247, ...patch },
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const agregarProgramaCanal = (prog: Omit<ProgramaCanal247, 'id'>) => {
    setEstado((prev) => {
      const nuevo: ProgramaCanal247 = {
        ...prog,
        id: `prog-${Date.now()}`,
      };
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        canal247: {
          ...prev.canal247,
          programacion: [...prev.canal247.programacion, nuevo],
          programaActivoId: nuevo.id,
        },
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const eliminarProgramaCanal = (programaId: string) => {
    setEstado((prev) => {
      const filtrados = prev.canal247.programacion.filter((p) => p.id !== programaId);
      const siguienteActivo =
        prev.canal247.programaActivoId === programaId
          ? filtrados[0]?.id ?? ''
          : prev.canal247.programaActivoId;
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        canal247: {
          ...prev.canal247,
          programacion: filtrados,
          programaActivoId: siguienteActivo,
        },
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const eliminarLetrero = (letreroId: string) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        letreros: prev.letreros.filter((l) => l.id !== letreroId),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const restaurarMultimediaLed = () => {
    const init = generarEstadoMultimediaLedInicial();
    guardarMultimediaLed(init);
    setEstado(init);
  };

  return {
    estado,
    actualizarLetrero,
    agregarMensajeLed,
    toggleMensajeLed,
    eliminarMensajeLed,
    actualizarCanal247,
    agregarProgramaCanal,
    eliminarProgramaCanal,
    eliminarLetrero,
    restaurarMultimediaLed,
  };
}
