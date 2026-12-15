'use client';

export type TecnologiaPantalla3D =
  | 'microled_8k'
  | 'oled_curvo'
  | 'matriz_led_rgb'
  | 'glass_led_transparente'
  | 'totem_vertical_hd';

export type TamanoPantalla3D = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export const CATALOGO_TECNOLOGIAS_3D: Record<
  TecnologiaPantalla3D,
  { label: string; badge: string; colorBorde: string; emissive: number }
> = {
  microled_8k: { label: 'MicroLED 8K Ultra-HD', badge: '8K HDR', colorBorde: '#22d3ee', emissive: 1.25 },
  oled_curvo: { label: 'OLED Curvo Panorámico', badge: 'OLED CURVE', colorBorde: '#a855f7', emissive: 1.15 },
  matriz_led_rgb: { label: 'Matriz LED Neón RGB', badge: 'LED NEON', colorBorde: '#f59e0b', emissive: 1.1 },
  glass_led_transparente: { label: 'Glass-LED Transparente', badge: 'GLASS AR', colorBorde: '#34d399', emissive: 1.0 },
  totem_vertical_hd: { label: 'Tótem Vertical Street', badge: 'TOTEM 4K', colorBorde: '#f43f5e', emissive: 1.2 },
};

export const PRESETS_TAMANO_3D: Record<
  TamanoPantalla3D,
  { label: string; ancho: number; alto: number }
> = {
  S: { label: 'S · Compacto Fachada', ancho: 0.55, alto: 0.2 },
  M: { label: 'M · Estándar Comercio', ancho: 0.85, alto: 0.34 },
  L: { label: 'L · Valla Esquinera', ancho: 1.15, alto: 0.52 },
  XL: { label: 'XL · Mega Pantalla Shibuya', ancho: 1.45, alto: 0.72 },
  XXL: { label: 'XXL · Torre Corona Azotea', ancho: 1.85, alto: 0.88 },
};

import { useEffect, useState } from 'react';
import { DIRECTORIO_33 } from './directorio33';

export type TipoUnidadMultimedia = 'letrero_led' | 'pantalla_247';
export type Anclaje3D =
  | 'fachada_frontal'
  | 'azotea_techo'
  | 'lateral_izquierdo'
  | 'lateral_derecho'
  | 'voladizo_calle'
  | 'totem_suelo';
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
  tecnologia?: TecnologiaPantalla3D;
  tamanoPreset?: TamanoPantalla3D;
  publicado?: boolean;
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
  unidades3D: UnidadMultimediaCiudadela[];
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

export function generarUnidades3DIniciales(): UnidadMultimediaCiudadela[] {
  return [
    {
      id: 'u3d-tokio-p01-mega',
      parcelaId: 'P-01',
      nodoId: 1,
      comercioNombre: 'KRAKEN SKY TOWER · MIRADOR 13',
      tipo: 'pantalla_247',
      textoMarquesina: 'KRAKEN 2.0 · COMUNA 13 SMART CITY EN VIVO 24/7',
      streamUrlOrAnimacion: 'ondas_neon',
      anclaje: 'fachada_frontal',
      posicion3D: { x: 0, y: 0.12, z: 0.02 },
      rotacion: { x: 0, y: 0, z: 0 },
      escala: { ancho: 0.88, alto: 0.42 },
      encendido: true,
      planActivo: true,
      estadoPago: 'pagado',
      tarifaMensualCop: 320000,
      fechaVencimiento: '2027-01-31',
      creadoEn: new Date().toISOString(),
    },
    {
      id: 'u3d-tokio-p01-crown',
      parcelaId: 'P-01',
      nodoId: 1,
      comercioNombre: 'KRAKEN ROOFTOP NEON',
      tipo: 'letrero_led',
      textoMarquesina: '★ MIRADOR PANORÁMICO & ARTE URBANO ★',
      anclaje: 'azotea_techo',
      posicion3D: { x: 0, y: 0.02, z: 0.08 },
      rotacion: { x: 0, y: 0, z: 0 },
      escala: { ancho: 0.94, alto: 0.22 },
      encendido: true,
      planActivo: true,
      estadoPago: 'pagado',
      tarifaMensualCop: 210000,
      fechaVencimiento: '2027-01-31',
      creadoEn: new Date().toISOString(),
    },
    {
      id: 'u3d-tokio-p08-consuelo',
      parcelaId: 'P-08',
      nodoId: 8,
      comercioNombre: 'CREMAS DOÑA CONSUELO',
      tipo: 'letrero_led',
      textoMarquesina: 'CREMAS DE MARACUYÁ Y MANGO BICHE · P-08',
      anclaje: 'fachada_frontal',
      posicion3D: { x: 0, y: 0.16, z: 0.02 },
      rotacion: { x: 0, y: 0, z: 0 },
      escala: { ancho: 0.82, alto: 0.22 },
      encendido: true,
      planActivo: true,
      estadoPago: 'pagado',
      tarifaMensualCop: 180000,
      fechaVencimiento: '2027-01-31',
      creadoEn: new Date().toISOString(),
    },
    {
      id: 'u3d-tokio-p12-galeria',
      parcelaId: 'P-12',
      nodoId: 12,
      comercioNombre: 'GALERÍA GRAFFITI SHIBUYA 13',
      tipo: 'pantalla_247',
      textoMarquesina: 'TOUR GRAFFITI & HIP HOP LIVE · ESCALERAS ELÉCTRICAS',
      streamUrlOrAnimacion: 'escaleras_pulso',
      anclaje: 'lateral_derecho',
      posicion3D: { x: 0.02, y: 0.1, z: 0 },
      rotacion: { x: 0, y: 0, z: 0 },
      escala: { ancho: 0.78, alto: 0.44 },
      encendido: true,
      planActivo: true,
      estadoPago: 'pagado',
      tarifaMensualCop: 260000,
      fechaVencimiento: '2027-01-31',
      creadoEn: new Date().toISOString(),
    },
    {
      id: 'u3d-tokio-p22-terraza',
      parcelaId: 'P-22',
      nodoId: 22,
      comercioNombre: 'TERRAZA NEÓN 22 · CAFÉ & BAR',
      tipo: 'letrero_led',
      textoMarquesina: 'CAFÉ DE ORIGEN · MÚSICA EN VIVO · VISTA 360°',
      anclaje: 'voladizo_calle',
      posicion3D: { x: -0.05, y: 0.08, z: 0 },
      rotacion: { x: 0, y: -18, z: 0 },
      escala: { ancho: 0.86, alto: 0.24 },
      encendido: true,
      planActivo: true,
      estadoPago: 'pagado',
      tarifaMensualCop: 195000,
      fechaVencimiento: '2027-01-31',
      creadoEn: new Date().toISOString(),
    },
  ];
}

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
    unidades3D: generarUnidades3DIniciales(),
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

  const crearUnidad3D = (
    nueva: Omit<UnidadMultimediaCiudadela, 'id' | 'creadoEn'>
  ) => {
    setEstado((prev) => {
      const item: UnidadMultimediaCiudadela = {
        ...nueva,
        id: `u3d-${Date.now()}`,
        creadoEn: new Date().toISOString(),
      };
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        unidades3D: [item, ...(prev.unidades3D || [])],
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const actualizarUnidad3D = (
    unidadId: string,
    patch: Partial<UnidadMultimediaCiudadela>
  ) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        unidades3D: (prev.unidades3D || []).map((u) =>
          u.id === unidadId ? { ...u, ...patch } : u
        ),
      };
      guardarMultimediaLed(next);
      return next;
    });
  };

  const eliminarUnidad3D = (unidadId: string) => {
    setEstado((prev) => {
      const next: EstadoMultimediaLedCiudadela = {
        ...prev,
        unidades3D: (prev.unidades3D || []).filter((u) => u.id !== unidadId),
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
    crearUnidad3D,
    actualizarUnidad3D,
    eliminarUnidad3D,
    restaurarMultimediaLed,
  };
}
