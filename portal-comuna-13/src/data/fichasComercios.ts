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
      nombre: 'Combo T\u00edpico Paisa / Especialidad de la Casa',
      descripcion: 'Preparaci\u00f3n artesanal tradicional del corredor de las Escaleras El\u00e9ctricas.',
      precio: 24000,
      tipo: 'producto',
      duracionOFormato: 'Porci\u00f3n completa + bebida',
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
      nombre: 'Degustaci\u00f3n Gastron\u00f3mica Guiada',
      descripcion: 'Recorrido de 3 sabores locales con historia del barrio.',
      precio: 45000,
      tipo: 'experiencia',
      duracionOFormato: '45 min \u00b7 Reserva previa',
    },
  ],
  'Caf\u00e9': [
    {
      id: 'caf-1',
      nombre: 'Caf\u00e9 de Origen Antioque\u00f1o Filtrado (V60 / Chemex)',
      descripcion: 'Grano seleccionado de altura tostado artesanalmente.',
      precio: 11000,
      tipo: 'producto',
      duracionOFormato: 'Taza 9 oz',
    },
    {
      id: 'caf-2',
      nombre: 'Cata de Caf\u00e9 Especial + Mirador',
      descripcion: 'Experiencia sensorial con barista local y vista a La Independencia.',
      precio: 38000,
      tipo: 'experiencia',
      duracionOFormato: '1 hora \u00b7 Cupos limitados',
    },
  ],
  Turismo: [
    {
      id: 'tur-1',
      nombre: 'Acceso Mirador Panor\u00e1mico + Foto Ne\u00f3n',
      descripcion: 'Ingreso a terraza mirador con puntos fotogr\u00e1ficos urbanos.',
      precio: 15000,
      tipo: 'experiencia',
      duracionOFormato: 'Acceso libre en horario',
    },
    {
      id: 'tur-2',
      nombre: 'Taller de Arte Urbano y Stencil en Vivo',
      descripcion: 'Crea tu propia pieza junto a artistas pl\u00e1sticos de la Comuna 13.',
      precio: 65000,
      tipo: 'experiencia',
      duracionOFormato: '1.5 horas \u00b7 Incluye materiales',
    },
  ],
  'Gu\u00edas': [
    {
      id: 'gui-1',
      nombre: 'Graffitour Hist\u00f3rico & Escaleras El\u00e9ctricas',
      descripcion: 'Recorrido guiado por murales, historia de transformaci\u00f3n y shows callejeros.',
      precio: 55000,
      tipo: 'experiencia',
      duracionOFormato: '2.5 horas \u00b7 Espa\u00f1ol / Ingl\u00e9s',
    },
    {
      id: 'gui-2',
      nombre: 'Tour Privado VIP Miradores y Galer\u00edas',
      descripcion: 'Ruta personalizada con gu\u00eda certificado local y paradas gastron\u00f3micas.',
      precio: 120000,
      tipo: 'experiencia',
      duracionOFormato: '3 horas \u00b7 Grupo privado',
    },
  ],
  'Centros de Salud': [
    {
      id: 'sal-1',
      nombre: 'Atenci\u00f3n Primaria y Orientaci\u00f3n en Salud',
      descripcion: 'Punto de atenci\u00f3n comunitaria y primeros auxilios en el sector.',
      precio: 0,
      tipo: 'experiencia',
      duracionOFormato: 'Atenci\u00f3n presencial',
    },
  ],
  'Bancos y Cajeros': [
    {
      id: 'ban-1',
      nombre: 'Retiros, Consultas y Corresponsal\u00eda',
      descripcion: 'Punto financiero disponible para visitantes y residentes.',
      precio: 0,
      tipo: 'producto',
      duracionOFormato: 'Servicio 24/7',
    },
  ],
  Alojamiento: [
    {
      id: 'alo-1',
      nombre: 'Noche en Habitaci\u00f3n Privada con Vista a la 13',
      descripcion: 'Alojamiento verificado en el coraz\u00f3n cultural de San Javier.',
      precio: 135000,
      tipo: 'experiencia',
      duracionOFormato: '1 noche \u00b7 Check-in 14:00',
    },
  ],
  Transporte: [
    {
      id: 'tra-1',
      nombre: 'Conexi\u00f3n Integrada Metro / Metrocable L\u00ednea J',
      descripcion: 'Acceso directo al sistema de transporte masivo de Medell\u00edn.',
      precio: 3650,
      tipo: 'producto',
      duracionOFormato: 'Trayecto integrado C\u00edvica',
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
