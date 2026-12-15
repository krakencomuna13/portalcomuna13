'use client';

import { useCallback, useEffect, useState } from 'react';
import { collection, doc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';

export interface ComercioEditable {
  nodoId: number;
  nombre: string;
  categoria: string;
  telefono: string;
  rut: string;
  direccion: string;
  visible: boolean;
  eliminado?: boolean;
}

export interface FacturaPos {
  id: string;
  numeroFactura: string;
  nodoId: number;
  comercioNombre: string;
  productoNombre: string;
  cantidad: number;
  clienteNombre: string;
  clienteDocumento: string;
  clienteEmail: string;
  clienteTelefono: string;
  subtotalCop: number;
  netoComercio90: number;
  comisionSuperadmin10: number;
  fechaIso: string;
}

export interface ElementoPropiedad {
  id: string;
  categoria: 'Estructura' | 'Interiores' | 'Iluminacion y Lujos' | 'Paisajismo y Vias';
  tipo: string;
  cantidad: number;
  x: number;
  z: number;
  fijado: boolean;
  activo: boolean;
  nivelMejora: number;
  estadoSalud: 'Optimo' | 'Requiere Reparacion';
  costoMejoraCop: number;
}

export interface PlanoPropiedad {
  propiedadId: string;
  areaTotalM2: number;
  areaConstruidaM2: number;
  areaJardinesM2: number;
  elementos: ElementoPropiedad[];
}

const KEY_COMERCIOS = 'pc13_comercios_editados_v1';
const KEY_FACTURAS = 'pc13_facturas_pos_v1';
const KEY_PLANOS = 'pc13_planos_propiedades_v1';

export const CATALOGO_ELEMENTOS_ARQ: Omit<ElementoPropiedad, 'id' | 'cantidad' | 'x' | 'z' | 'fijado' | 'activo' | 'nivelMejora' | 'estadoSalud'>[] = [
  { categoria: 'Estructura', tipo: 'Habitaciones VIP', costoMejoraCop: 450000 },
  { categoria: 'Estructura', tipo: 'Banos Modernos', costoMejoraCop: 320000 },
  { categoria: 'Estructura', tipo: 'Pisos / Niveles', costoMejoraCop: 680000 },
  { categoria: 'Estructura', tipo: 'Puertas Blindadas / Acceso', costoMejoraCop: 180000 },
  { categoria: 'Estructura', tipo: 'Puentes Panoramicos', costoMejoraCop: 520000 },
  { categoria: 'Iluminacion y Lujos', tipo: 'Fuentes de Agua Neon', costoMejoraCop: 390000 },
  { categoria: 'Iluminacion y Lujos', tipo: 'Lujos & Mobiliario Lounge', costoMejoraCop: 410000 },
  { categoria: 'Iluminacion y Lujos', tipo: 'Accesorios Interactivos AR', costoMejoraCop: 250000 },
  { categoria: 'Iluminacion y Lujos', tipo: 'Luces Arquitectonicas LED', costoMejoraCop: 190000 },
  { categoria: 'Paisajismo y Vias', tipo: 'Vias Peatonal / Senderos', costoMejoraCop: 340000 },
  { categoria: 'Paisajismo y Vias', tipo: 'Plantacion Cafe & Orquideas', costoMejoraCop: 220000 },
  { categoria: 'Paisajismo y Vias', tipo: 'Jardines Verticales 3D', costoMejoraCop: 290000 },
];

export function crearPlanoDefault(propiedadId: string): PlanoPropiedad {
  return {
    propiedadId,
    areaTotalM2: 185,
    areaConstruidaM2: 120,
    areaJardinesM2: 65,
    elementos: [
      { id: 'el-1', categoria: 'Estructura', tipo: 'Habitaciones VIP', cantidad: 2, x: 25, z: 30, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 450000 },
      { id: 'el-2', categoria: 'Estructura', tipo: 'Banos Modernos', cantidad: 2, x: 40, z: 30, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 320000 },
      { id: 'el-3', categoria: 'Estructura', tipo: 'Pisos / Niveles', cantidad: 2, x: 50, z: 50, fijado: true, activo: true, nivelMejora: 2, estadoSalud: 'Optimo', costoMejoraCop: 680000 },
      { id: 'el-4', categoria: 'Estructura', tipo: 'Puertas Blindadas / Acceso', cantidad: 3, x: 15, z: 55, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 180000 },
      { id: 'el-5', categoria: 'Estructura', tipo: 'Puentes Panoramicos', cantidad: 1, x: 70, z: 25, fijado: false, activo: true, nivelMejora: 1, estadoSalud: 'Requiere Reparacion', costoMejoraCop: 520000 },
      { id: 'el-6', categoria: 'Iluminacion y Lujos', tipo: 'Fuentes de Agua Neon', cantidad: 1, x: 65, z: 65, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 390000 },
      { id: 'el-7', categoria: 'Iluminacion y Lujos', tipo: 'Luces Arquitectonicas LED', cantidad: 8, x: 50, z: 20, fijado: true, activo: true, nivelMejora: 2, estadoSalud: 'Optimo', costoMejoraCop: 190000 },
      { id: 'el-8', categoria: 'Paisajismo y Vias', tipo: 'Vias Peatonal / Senderos', cantidad: 2, x: 35, z: 80, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 340000 },
      { id: 'el-9', categoria: 'Paisajismo y Vias', tipo: 'Plantacion Cafe & Orquideas', cantidad: 6, x: 80, z: 75, fijado: false, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 220000 },
      { id: 'el-10', categoria: 'Paisajismo y Vias', tipo: 'Jardines Verticales 3D', cantidad: 4, x: 20, z: 75, fijado: true, activo: true, nivelMejora: 1, estadoSalud: 'Optimo', costoMejoraCop: 290000 },
    ],
  };
}

export function useComercioYPlanoStore() {
  const [comercios, setComercios] = useState<Record<number, ComercioEditable>>(() => {
    const base: Record<number, ComercioEditable> = {};
    DIRECTORIO_33.forEach((n) => {
      base[n.id] = {
        nodoId: n.id,
        nombre: n.nombre,
        categoria: n.categoria,
        telefono: n.telefono || '+57 310 450 1313',
        rut: '901.413.0' + String(n.id).padStart(2, '0') + '-8',
        direccion: n.direccion || 'Comuna 13, Medellin',
        visible: true,
        eliminado: false,
      };
    });
    return base;
  });

  const [facturas, setFacturas] = useState<FacturaPos[]>([]);
  const [planos, setPlanos] = useState<Record<string, PlanoPropiedad>>({});

  useEffect(() => {
    try {
      const cRaw = localStorage.getItem(KEY_COMERCIOS);
      if (cRaw) setComercios((prev) => ({ ...prev, ...JSON.parse(cRaw) }));
      const fRaw = localStorage.getItem(KEY_FACTURAS);
      if (fRaw) setFacturas(JSON.parse(fRaw));
      const pRaw = localStorage.getItem(KEY_PLANOS);
      if (pRaw) setPlanos(JSON.parse(pRaw));
    } catch {}

    try {
      const db = getFirestore();
      const unsub = onSnapshot(collection(db, 'comercios_perfiles'), (snap) => {
        if (snap.empty) return;
        setComercios((prev) => {
          const next = { ...prev };
          snap.forEach((d) => {
            const data = d.data() as ComercioEditable;
            if (data && typeof data.nodoId === 'number') {
              next[data.nodoId] = { ...next[data.nodoId], ...data };
            }
          });
          try { localStorage.setItem(KEY_COMERCIOS, JSON.stringify(next)); } catch {}
          return next;
        });
      });
      return () => unsub();
    } catch {
      return undefined;
    }
  }, []);

  const guardarComercio = useCallback(async (nodoId: number, cambios: Partial<ComercioEditable>) => {
    let actualizado: ComercioEditable | null = null;
    setComercios((prev) => {
      const actual = prev[nodoId];
      if (!actual) return prev;
      actualizado = { ...actual, ...cambios };
      const next = { ...prev, [nodoId]: actualizado };
      try { localStorage.setItem(KEY_COMERCIOS, JSON.stringify(next)); } catch {}
      return next;
    });
    if (actualizado) {
      try {
        const db = getFirestore();
        await setDoc(doc(db, 'comercios_perfiles', 'nodo-' + nodoId), actualizado, { merge: true });
      } catch {}
    }
  }, []);

  const registrarFacturaPos = useCallback((nueva: Omit<FacturaPos, 'id' | 'numeroFactura' | 'netoComercio90' | 'comisionSuperadmin10' | 'fechaIso'>) => {
    const netoComercio90 = Math.round(nueva.subtotalCop * 0.9);
    const comisionSuperadmin10 = nueva.subtotalCop - netoComercio90;
    const factura: FacturaPos = {
      ...nueva,
      id: 'fac-' + Date.now(),
      numeroFactura: 'FV-C13-' + Math.floor(10000 + Math.random() * 90000),
      netoComercio90,
      comisionSuperadmin10,
      fechaIso: new Date().toISOString(),
    };
    setFacturas((prev) => {
      const next = [factura, ...prev];
      try { localStorage.setItem(KEY_FACTURAS, JSON.stringify(next)); } catch {}
      return next;
    });
    return factura;
  }, []);

  const obtenerPlano = useCallback((propiedadId: string): PlanoPropiedad => {
    return planos[propiedadId] || crearPlanoDefault(propiedadId);
  }, [planos]);

  const guardarPlano = useCallback((propiedadId: string, plano: PlanoPropiedad) => {
    setPlanos((prev) => {
      const next = { ...prev, [propiedadId]: plano };
      try { localStorage.setItem(KEY_PLANOS, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return {
    comercios,
    guardarComercio,
    facturas,
    registrarFacturaPos,
    obtenerPlano,
    guardarPlano,
  };
}
