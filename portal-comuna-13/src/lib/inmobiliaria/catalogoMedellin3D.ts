export type TipologiaInmobiliaria3D =
  | 'burbuja'
  | 'carrito_ambulante'
  | 'vivienda_movil'
  | 'local_comercial'
  | 'vivienda_tematica'
  | 'edificio'
  | 'rascacielos'
  | 'maravilla';

export interface EspecificacionTipologia3D {
  id: TipologiaInmobiliaria3D;
  nombre: string;
  areaSugeridaM2: number;
  precioM2MedellinCOP: number;
  valorComercialBaseCOP: number;
  roiAnualEstimado: number;
  escala3D: [number, number, number];
  colorSugerido: string;
  usoEcosistema: string;
}

export interface PropiedadModeloInversion {
  id: string;
  codigo: string;
  tipologia: TipologiaInmobiliaria3D;
  nombre: string;
  areaM2: number;
  precioM2COP: number;
  valorComercialCOP: number;
  roiAnualEstimado: number;
  usoEcosistema: string;
  caracteristicas: string[];
  posicion3D: [number, number, number];
  escala3D: [number, number, number];
  colorAcento: string;
  esModeloInversion: true;
  estadoInversion: 'modelo_disponible';
}

export const TIPOLOGIAS_MEDELLIN_3D: Record<
  TipologiaInmobiliaria3D,
  EspecificacionTipologia3D
> = {
  burbuja: {
    id: 'burbuja',
    nombre: 'Propiedad Burbuja / Modulo Pop-Up',
    areaSugeridaM2: 4,
    precioM2MedellinCOP: 4200000,
    valorComercialBaseCOP: 16800000,
    roiAnualEstimado: 24,
    escala3D: [0.85, 0.75, 0.85],
    colorSugerido: '#22d3ee',
    usoEcosistema: 'Activacion rapida, souvenires y degustacion',
  },
  carrito_ambulante: {
    id: 'carrito_ambulante',
    nombre: 'Carrito Ambulante de Productos',
    areaSugeridaM2: 3,
    precioM2MedellinCOP: 3500000,
    valorComercialBaseCOP: 10500000,
    roiAnualEstimado: 28,
    escala3D: [0.75, 0.65, 0.65],
    colorSugerido: '#f59e0b',
    usoEcosistema: 'Helados, cafe y snacks moviles en corredor',
  },
  vivienda_movil: {
    id: 'vivienda_movil',
    nombre: 'Vivienda Movil / Tiny House',
    areaSugeridaM2: 24,
    precioM2MedellinCOP: 4800000,
    valorComercialBaseCOP: 115200000,
    roiAnualEstimado: 18,
    escala3D: [1.35, 1.05, 1.15],
    colorSugerido: '#34d399',
    usoEcosistema: 'Hospedaje corto y glamping urbano panoramico',
  },
  local_comercial: {
    id: 'local_comercial',
    nombre: 'Local Comercial Tradicional',
    areaSugeridaM2: 35,
    precioM2MedellinCOP: 6500000,
    valorComercialBaseCOP: 227500000,
    roiAnualEstimado: 16,
    escala3D: [1.5, 1.35, 1.35],
    colorSugerido: '#f97316',
    usoEcosistema: 'Galeria, restaurante o tienda ancla',
  },
  vivienda_tematica: {
    id: 'vivienda_tematica',
    nombre: 'Vivienda Tematica / Loft Arte',
    areaSugeridaM2: 55,
    precioM2MedellinCOP: 5800000,
    valorComercialBaseCOP: 319000000,
    roiAnualEstimado: 17,
    escala3D: [1.75, 1.65, 1.55],
    colorSugerido: '#e879f9',
    usoEcosistema: 'Experiencia inmersiva y alojamiento boutique',
  },
  edificio: {
    id: 'edificio',
    nombre: 'Edificio Mixto (3-5 pisos)',
    areaSugeridaM2: 280,
    precioM2MedellinCOP: 6200000,
    valorComercialBaseCOP: 1736000000,
    roiAnualEstimado: 14,
    escala3D: [2.2, 2.8, 2.0],
    colorSugerido: '#60a5fa',
    usoEcosistema: 'Comercio en primer nivel y apartamentos turisticos',
  },
  rascacielos: {
    id: 'rascacielos',
    nombre: 'Rascacielos / Torre Mirador',
    areaSugeridaM2: 1200,
    precioM2MedellinCOP: 7800000,
    valorComercialBaseCOP: 9360000000,
    roiAnualEstimado: 13,
    escala3D: [2.5, 4.6, 2.5],
    colorSugerido: '#818cf8',
    usoEcosistema: 'Hub corporativo, hotel y mirador 360',
  },
  maravilla: {
    id: 'maravilla',
    nombre: 'Maravilla / Monumento Icono 3D',
    areaSugeridaM2: 450,
    precioM2MedellinCOP: 9500000,
    valorComercialBaseCOP: 4275000000,
    roiAnualEstimado: 21,
    escala3D: [2.4, 3.6, 2.4],
    colorSugerido: '#fbbf24',
    usoEcosistema: 'Hito turistico tipo Mano Neon y pauta global',
  },
};

export function calcularAvaluoMedellinCOP(
  tipologia: TipologiaInmobiliaria3D,
  areaM2?: number
): {
  areaM2: number;
  precioM2COP: number;
  valorComercialCOP: number;
} {
  const spec = TIPOLOGIAS_MEDELLIN_3D[tipologia];
  const area = areaM2 && areaM2 > 0 ? Math.round(areaM2) : spec.areaSugeridaM2;
  return {
    areaM2: area,
    precioM2COP: spec.precioM2MedellinCOP,
    valorComercialCOP: area * spec.precioM2MedellinCOP,
  };
}

export const PROPIEDADES_MODELO_INVERSION: PropiedadModeloInversion[] = [
  {
    id: 'MOD-01',
    codigo: 'MOD-01',
    tipologia: 'burbuja',
    nombre: 'Burbuja Pop-Up Mirador 13',
    areaM2: 4,
    precioM2COP: 4200000,
    valorComercialCOP: 16800000,
    roiAnualEstimado: 24,
    usoEcosistema: 'Activacion rapida, souvenires y degustacion',
    caracteristicas: [
      'Capsula panoramica modular de 4 m2',
      'Punto POS con cobro QR Nequi/Daviplata y split 90/10',
      'Letrero LED superior programable',
    ],
    posicion3D: [-4.8, 0.5, 3.6],
    escala3D: [0.85, 0.75, 0.85],
    colorAcento: '#22d3ee',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-02',
    codigo: 'MOD-02',
    tipologia: 'carrito_ambulante',
    nombre: 'Carrito Gourmet Ruta Graffiti',
    areaM2: 3,
    precioM2COP: 3500000,
    valorComercialCOP: 10500000,
    roiAnualEstimado: 28,
    usoEcosistema: 'Helados, cafe y snacks moviles en corredor',
    caracteristicas: [
      'Unidad movil autonoma con panel solar integrado',
      'Cobro NFC sin contacto y QR dinamico',
      'Permiso de rotacion en corredor peatonal',
    ],
    posicion3D: [-3.4, 0.5, 4.1],
    escala3D: [0.75, 0.65, 0.65],
    colorAcento: '#f59e0b',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-03',
    codigo: 'MOD-03',
    tipologia: 'vivienda_movil',
    nombre: 'Tiny House Nido de la Montana',
    areaM2: 24,
    precioM2COP: 4800000,
    valorComercialCOP: 115200000,
    roiAnualEstimado: 18,
    usoEcosistema: 'Hospedaje corto y glamping urbano panoramico',
    caracteristicas: [
      'Modulo habitable de 24 m2 con deck mirador',
      'Domotica, fibra optica y cerradura inteligente',
      'Operacion lista para renta turistica corta',
    ],
    posicion3D: [-5.4, 1.4, 1.6],
    escala3D: [1.35, 1.05, 1.15],
    colorAcento: '#34d399',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-04',
    codigo: 'MOD-04',
    tipologia: 'local_comercial',
    nombre: 'Local Ancla Galeria Escaleras',
    areaM2: 35,
    precioM2COP: 6500000,
    valorComercialCOP: 227500000,
    roiAnualEstimado: 16,
    usoEcosistema: 'Galeria, restaurante o tienda ancla',
    caracteristicas: [
      'Area comercial de 35 m2 en eje de alto flujo',
      'Fachada intervenida, bodega y letrero LED',
      'Acometidas completas de energia, agua y fibra',
    ],
    posicion3D: [4.2, 1.2, 3.2],
    escala3D: [1.5, 1.35, 1.35],
    colorAcento: '#f97316',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-05',
    codigo: 'MOD-05',
    tipologia: 'vivienda_tematica',
    nombre: 'Loft Inmersivo Casa Mural',
    areaM2: 55,
    precioM2COP: 5800000,
    valorComercialCOP: 319000000,
    roiAnualEstimado: 17,
    usoEcosistema: 'Experiencia inmersiva y alojamiento boutique',
    caracteristicas: [
      'Loft artistico de 55 m2 con muralismo 360',
      'Pantalla Canal 24/7 y experiencia sonora privada',
      'Doble monetizacion: estadia + experiencias',
    ],
    posicion3D: [5.1, 1.9, 1.2],
    escala3D: [1.75, 1.65, 1.55],
    colorAcento: '#e879f9',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-06',
    codigo: 'MOD-06',
    tipologia: 'edificio',
    nombre: 'Edificio Cultural y Suites 13',
    areaM2: 280,
    precioM2COP: 6200000,
    valorComercialCOP: 1736000000,
    roiAnualEstimado: 14,
    usoEcosistema: 'Comercio en primer nivel y apartamentos turisticos',
    caracteristicas: [
      '4 niveles (280 m2): locales en P1 + 6 suites',
      'Terraza rooftop con vista al valle de Aburra',
      'Gestion centralizada de servicios en Ciudadela',
    ],
    posicion3D: [-5.6, 2.5, -1.8],
    escala3D: [2.2, 2.8, 2.0],
    colorAcento: '#60a5fa',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-07',
    codigo: 'MOD-07',
    tipologia: 'rascacielos',
    nombre: 'Torre Mirador Ciudadela Viva',
    areaM2: 1200,
    precioM2COP: 7800000,
    valorComercialCOP: 9360000000,
    roiAnualEstimado: 13,
    usoEcosistema: 'Hub corporativo, hotel y mirador 360',
    caracteristicas: [
      'Torre insignia de 1.200 m2 con observatorio 360',
      'Hotel boutique, coworking creativo y centro financiero',
      'Fachada con letreros LED programables de gran formato',
    ],
    posicion3D: [5.6, 3.2, -2.4],
    escala3D: [2.5, 4.6, 2.5],
    colorAcento: '#818cf8',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
  {
    id: 'MOD-08',
    codigo: 'MOD-08',
    tipologia: 'maravilla',
    nombre: 'Monumento Faro de Luz C13',
    areaM2: 450,
    precioM2COP: 9500000,
    valorComercialCOP: 4275000000,
    roiAnualEstimado: 21,
    usoEcosistema: 'Hito turistico tipo Mano Neon y pauta global',
    caracteristicas: [
      'Escultura arquitectonica iluminada de 450 m2',
      'Pantalla Canal 24/7 para transmisiones y patrocinios',
      'Ancla de alto trafico y valorizacion del entorno',
    ],
    posicion3D: [0.0, 4.1, -3.9],
    escala3D: [2.4, 3.6, 2.4],
    colorAcento: '#fbbf24',
    esModeloInversion: true,
    estadoInversion: 'modelo_disponible',
  },
];
