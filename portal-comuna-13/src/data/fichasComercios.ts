import { CategoriaNodo, NodoComuna13 } from './directorio33';

export interface ItemCatalogoNodo {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  tipo: 'producto' | 'experiencia';
  duracionOFormato: string;
}

export interface FichaEnriquecidaNodo {
  nodo: NodoComuna13;
  estadoVivo: 'conectado' | 'ausente' | 'desconectado';
  calificacion: number;
  resenas: number;
  tiempoRespuesta: string;
  items: ItemCatalogoNodo[];
}

const CATALOGO_POR_CATEGORIA: Record<CategoriaNodo, ItemCatalogoNodo[]> = {
  Comida: [
    {
      id: 'com-1',
      nombre: 'Combo Típico Paisa / Especialidad de la Casa',
      descripcion: 'Preparación artesanal tradicional del corredor de las Escaleras Eléctricas.',
      precio: 24000,
      tipo: 'producto',
      duracionOFormato: 'Porción completa + bebida',
    },
    {
      id: 'com-2',
      nombre: 'Crema Artesanal / Antojo Tradicional C13',
      descripcion: 'Receta local fresca ideal para recorrer los miradores.',
      precio: 12000,
      tipo: 'producto',
      duracionOFormato: 'Vaso 12 oz',
    },
    {
      id: 'com-3',
      nombre: 'Degustación Gastronómica Guiada',
      descripcion: 'Recorrido de 3 sabores locales con historia del barrio.',
      precio: 45000,
      tipo: 'experiencia',
      duracionOFormato: '45 min · Reserva previa',
    },
  ],
  'Café': [
    {
      id: 'caf-1',
      nombre: 'Café de Origen Antioqueño Filtrado (V60 / Chemex)',
      descripcion: 'Grano seleccionado de altura tostado artesanalmente.',
      precio: 11000,
      tipo: 'producto',
      duracionOFormato: 'Taza 9 oz',
    },
    {
      id: 'caf-2',
      nombre: 'Cata de Café Especial + Mirador',
      descripcion: 'Experiencia sensorial con barista local y vista a La Independencia.',
      precio: 38000,
      tipo: 'experiencia',
      duracionOFormato: '1 hora · Cupos limitados',
    },
  ],
  Turismo: [
    {
      id: 'tur-1',
      nombre: 'Acceso Mirador Panorámico + Foto Neón',
      descripcion: 'Ingreso a terraza mirador con puntos fotográficos urbanos.',
      precio: 15000,
      tipo: 'experiencia',
      duracionOFormato: 'Acceso libre en horario',
    },
    {
      id: 'tur-2',
      nombre: 'Taller de Arte Urbano y Stencil en Vivo',
      descripcion: 'Crea tu propia pieza junto a artistas plásticos de la Comuna 13.',
      precio: 65000,
      tipo: 'experiencia',
      duracionOFormato: '1.5 horas · Incluye materiales',
    },
  ],
  'Guías': [
    {
      id: 'gui-1',
      nombre: 'Graffitour Histórico & Escaleras Eléctricas',
      descripcion: 'Recorrido guiado por murales, historia de transformación y shows callejeros.',
      precio: 55000,
      tipo: 'experiencia',
      duracionOFormato: '2.5 horas · Español / Inglés',
    },
    {
      id: 'gui-2',
      nombre: 'Tour Privado VIP Miradores y Galerías',
      descripcion: 'Ruta personalizada con guía certificado local y paradas gastronómicas.',
      precio: 120000,
      tipo: 'experiencia',
      duracionOFormato: '3 horas · Grupo privado',
    },
  ],
  'Centros de Salud': [
    {
      id: 'sal-1',
      nombre: 'Atención Primaria y Orientación en Salud',
      descripcion: 'Punto de atención comunitaria y primeros auxilios en el sector.',
      precio: 0,
      tipo: 'experiencia',
      duracionOFormato: 'Atención presencial',
    },
  ],
  'Bancos y Cajeros': [
    {
      id: 'ban-1',
      nombre: 'Retiros, Consultas y Corresponsalía',
      descripcion: 'Punto financiero disponible para visitantes y residentes.',
      precio: 0,
      tipo: 'producto',
      duracionOFormato: 'Servicio 24/7',
    },
  ],
  Alojamiento: [
    {
      id: 'alo-1',
      nombre: 'Noche en Habitación Privada con Vista a la 13',
      descripcion: 'Alojamiento verificado en el corazón cultural de San Javier.',
      precio: 135000,
      tipo: 'experiencia',
      duracionOFormato: '1 noche · Check-in 14:00',
    },
  ],
  Transporte: [
    {
      id: 'tra-1',
      nombre: 'Conexión Integrada Metro / Metrocable Línea J',
      descripcion: 'Acceso directo al sistema de transporte masivo de Medellín.',
      precio: 3650,
      tipo: 'producto',
      duracionOFormato: 'Trayecto integrado Cívica',
    },
  ],
};

export function getFichaEnriquecida(nodo: NodoComuna13): FichaEnriquecidaNodo {
  const estadoVivo =
    nodo.id % 5 === 0
      ? 'ausente'
      : nodo.id % 7 === 0
        ? 'desconectado'
        : 'conectado';

  const baseItems = CATALOGO_POR_CATEGORIA[nodo.categoria] || [];
  const items = baseItems.map((it) => ({
    ...it,
    id: nodo.id + '-' + it.id,
  }));

  return {
    nodo,
    estadoVivo,
    calificacion: Number((4.7 + (nodo.id % 4) * 0.1).toFixed(1)),
    resenas: 24 + nodo.id * 7,
    tiempoRespuesta: estadoVivo === 'conectado' ? '< 3 min' : '15 min',
    items,
  };
}
