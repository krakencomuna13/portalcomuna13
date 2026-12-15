'use client';

export interface ResenaVisitante {
  id: string;
  nodoId: number;
  nodoNombre: string;
  autorUid: string;
  autorNombre: string;
  autorEmail?: string;
  estrellas: number; // 1 a 5
  aspectoDestacado: string;
  comentario: string;
  creadoEn: string;
}

const STORAGE_KEY = 'portal_c13_resenas_visitantes_v1';

const RESENAS_INICIALES: ResenaVisitante[] = [
  {
    id: 'rev-seed-1',
    nodoId: 1,
    nodoNombre: 'Mirador y Nodos Centrales Comuna 13',
    autorUid: 'seed-visitante-1',
    autorNombre: 'Valentina Restrepo · Visitante',
    estrellas: 5,
    aspectoDestacado: 'Arte Urbano & Vista',
    comentario: 'Recorrido increíble, murales vibrantes y excelente orientación en toda la zona.',
    creadoEn: '2026-12-10T15:30:00.000Z',
  },
  {
    id: 'rev-seed-8',
    nodoId: 8,
    nodoNombre: 'Gastronomía y Tradición Local',
    autorUid: 'seed-visitante-2',
    autorNombre: 'Mateo Zapata · Viajero',
    estrellas: 5,
    aspectoDestacado: 'Atención & Sabores',
    comentario: 'Atención muy cálida, productos frescos y ubicación fácil de encontrar en la ruta.',
    creadoEn: '2026-12-12T18:10:00.000Z',
  },
  {
    id: 'rev-seed-19',
    nodoId: 19,
    nodoNombre: 'Escaleras Eléctricas & Cultura',
    autorUid: 'seed-visitante-3',
    autorNombre: 'Camila Ospina · Turista',
    estrellas: 4,
    aspectoDestacado: 'Acceso & Energía',
    comentario: 'Ambiente lleno de música y cultura local; ideal para recorrer con calma.',
    creadoEn: '2026-12-13T12:00:00.000Z',
  },
];

export function cargarResenasVisitantes(): ResenaVisitante[] {
  if (typeof window === 'undefined') return RESENAS_INICIALES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(RESENAS_INICIALES));
      return RESENAS_INICIALES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : RESENAS_INICIALES;
  } catch {
    return RESENAS_INICIALES;
  }
}

export function guardarResenasVisitantes(lista: ResenaVisitante[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Ignorar errores de cuota de almacenamiento local
  }
}

export function calcularResumenCalificacion(resenas: ResenaVisitante[]): {
  promedio: number;
  total: number;
} {
  if (!resenas.length) return { promedio: 0, total: 0 };
  const suma = resenas.reduce((acc, item) => acc + Number(item.estrellas || 0), 0);
  const promedio = Number((suma / resenas.length).toFixed(1));
  return { promedio, total: resenas.length };
}
