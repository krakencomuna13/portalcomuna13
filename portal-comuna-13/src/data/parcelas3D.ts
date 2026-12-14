'use client';

import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export type TipoTecho = 'plano' | 'dos_aguas' | 'terraza_mirador' | 'pergola';
export type TipoTextura = 'lisa' | 'ladrillo' | 'graffiti_mural' | 'madera';

export interface ParcelaDiseno {
  ancho: number;
  profundidad: number;
  altura: number;
  pisos: number;
  rotacionY: number;
  colorFachada: string;
  colorTecho: string;
  colorDetalles: string;
  colorVentanas: string;
  rugosidad: number;
  metalicidad: number;
  tipoTecho: TipoTecho;
  textura: TipoTextura;
  textoMural: string;
  textoNeon: string;
  colorNeon: string;
  intensidadNeon: number;
  luzPropia: boolean;
  colorLuzPropia: string;
  toldo: boolean;
  colorToldo: string;
  antena: boolean;
  vegetacion: boolean;
  mesasTerraza: boolean;
}

export interface ParcelaPropiedad {
  id: string; // P-01 .. P-25+
  numero: number;
  nombreLote: string;
  sector: string;
  x: number;
  z: number;
  nodoId: number | null;
  estado: 'disponible' | 'asignada' | 'destacada';
  diseno: ParcelaDiseno;
}

const STORAGE_KEY = 'portal_c13_parcelas_v1';
const EVENT_NAME = 'portal_c13_parcelas_updated';

const FACHADAS_BASE = [
  '#c85a32',
  '#d99b26',
  '#2d7a9c',
  '#4a8f5c',
  '#b84a39',
  '#e07a38',
  '#3c6e91',
];

const TECHOS_BASE = ['#9e472a', '#7c3a23', '#475569', '#854d0e'];

const NODOS_INICIALES: Record<number, number> = {
  1: 8,
  4: 1,
  7: 12,
  11: 20,
  15: 14,
  19: 29,
  22: 31,
};

export function getSectorPorZ(z: number): string {
  if (z >= 1.3) return 'Terraza 1 · Calle Principal';
  if (z >= 0.1) return 'Terraza 2 · Tramo Inferior';
  if (z >= -1.0) return 'Terraza 3 · Tramo Medio';
  if (z >= -2.0) return 'Terraza 4 · Tramo Alto';
  return 'Terraza 5 · Cima Mirador';
}

export function esParcelaValida(item: unknown): item is ParcelaPropiedad {
  if (typeof item !== 'object' || item === null) return false;
  const p = item as Record<string, unknown>;
  const d = p.diseno as Record<string, unknown> | undefined;
  return (
    typeof p.id === 'string' &&
    typeof p.numero === 'number' &&
    typeof p.nombreLote === 'string' &&
    typeof p.x === 'number' &&
    typeof p.z === 'number' &&
    typeof d === 'object' &&
    d !== null &&
    typeof d.ancho === 'number' &&
    typeof d.profundidad === 'number' &&
    typeof d.altura === 'number' &&
    typeof d.pisos === 'number' &&
    typeof d.colorFachada === 'string'
  );
}

export function generarParcelasIniciales(): ParcelaPropiedad[] {
  const lista: ParcelaPropiedad[] = [];
  let contador = 1;

  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const x = Number((gx * 1.08).toFixed(2));
      const z = Number((gz * 1.05).toFixed(2));

      const corredorX = -0.35 - z * 0.55;
      if (Math.abs(x - corredorX) < 0.9) continue;
      if (Math.abs(x) < 1.25 && z < -1.6) continue;

      const numero = contador++;
      const id = `P-${String(numero).padStart(2, '0')}`;
      const colorIdx = Math.abs(gx * 5 + gz * 3);
      const h = Number((0.55 + (Math.abs(gx * 7 + gz * 13) % 4) * 0.16).toFixed(2));
      const nodoId = NODOS_INICIALES[numero] ?? null;

      lista.push({
        id,
        numero,
        nombreLote: `Propiedad ${id}`,
        sector: getSectorPorZ(z),
        x,
        z,
        nodoId,
        estado: nodoId ? 'asignada' : 'disponible',
        diseno: {
          ancho: 0.84,
          profundidad: 0.84,
          altura: h,
          pisos: Math.max(1, Math.round(h / 0.35)),
          rotacionY: 0,
          colorFachada: FACHADAS_BASE[colorIdx % FACHADAS_BASE.length],
          colorTecho: TECHOS_BASE[colorIdx % TECHOS_BASE.length],
          colorDetalles: '#f8fafc',
          colorVentanas: colorIdx % 2 === 0 ? '#fde68a' : '#7dd3fc',
          rugosidad: 0.78,
          metalicidad: 0.08,
          tipoTecho: numero % 5 === 0 ? 'terraza_mirador' : numero % 3 === 0 ? 'dos_aguas' : 'plano',
          textura: numero % 4 === 0 ? 'graffiti_mural' : numero % 2 === 0 ? 'ladrillo' : 'lisa',
          textoMural: `C13 · ${id}`,
          textoNeon: nodoId ? `LOCAL ${id}` : '',
          colorNeon: '#22d3ee',
          intensidadNeon: 1.4,
          luzPropia: Boolean(nodoId),
          colorLuzPropia: '#f59e0b',
          toldo: numero % 3 === 1,
          colorToldo: '#f97316',
          antena: numero % 6 === 0,
          vegetacion: numero % 4 === 2,
          mesasTerraza: numero % 5 === 0,
        },
      });
    }
  }

  return lista;
}

export function cargarParcelas(): ParcelaPropiedad[] {
  if (typeof window === 'undefined') return generarParcelasIniciales();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const iniciales = generarParcelasIniciales();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(iniciales));
      return iniciales;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return generarParcelasIniciales();
    const validas = parsed.filter(esParcelaValida);
    return validas.length > 0 ? validas : generarParcelasIniciales();
  } catch {
    return generarParcelasIniciales();
  }
}

export function guardarParcelas(parcelas: ParcelaPropiedad[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parcelas));
  window.dispatchEvent(new Event(EVENT_NAME));
  setDoc(
    doc(db, 'configuracion_3d', 'parcelas_comuna13'),
    { parcelas, updatedAt: new Date().toISOString() },
    { merge: true }
  ).catch(() => {});
}

export function useParcelas3D() {
  const [parcelas, setParcelas] = useState<ParcelaPropiedad[]>(() =>
    generarParcelasIniciales()
  );

  useEffect(() => {
    setParcelas(cargarParcelas());
    const sync = () => setParcelas(cargarParcelas());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    const unsubCloud = onSnapshot(
      doc(db, 'configuracion_3d', 'parcelas_comuna13'),
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data()?.parcelas) && snap.data().parcelas.length > 0) {
          const cloud = snap.data().parcelas as ParcelaPropiedad[];
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cloud));
          setParcelas(cloud);
        }
      },
      () => {}
    );
    return () => {
      unsubCloud();
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const actualizarParcela = (
    id: string,
    updater: (prev: ParcelaPropiedad) => ParcelaPropiedad
  ) => {
    setParcelas((prev) => {
      const next = prev.map((p) => (p.id === id ? updater(p) : p));
      guardarParcelas(next);
      return next;
    });
  };

  const agregarParcela = (nueva: ParcelaPropiedad) => {
    setParcelas((prev) => {
      const next = [...prev, nueva];
      guardarParcelas(next);
      return next;
    });
  };

  const eliminarParcela = (id: string) => {
    setParcelas((prev) => {
      const next = prev.filter((p) => p.id !== id);
      guardarParcelas(next);
      return next;
    });
  };

  const reemplazarTodas = (nuevas: ParcelaPropiedad[]) => {
    guardarParcelas(nuevas);
    setParcelas(nuevas);
  };

  const restaurarFabrica = () => {
    const iniciales = generarParcelasIniciales();
    guardarParcelas(iniciales);
    setParcelas(iniciales);
  };

  return {
    parcelas,
    actualizarParcela,
    agregarParcela,
    eliminarParcela,
    reemplazarTodas,
    restaurarFabrica,
  };
}
