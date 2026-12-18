import type { ParcelaDiseno, ParcelaPropiedad } from "./parcelas3D";
import { getSectorPorZ } from "./parcelas3D";

export type TipoObjeto3D =
  | "iglesia"
  | "panaderia"
  | "turismo_c13"
  | "hospital"
  | "legumbreria"
  | "restaurante"
  | "discoteca"
  | "bar"
  | "licorera"
  | "tienda_regalos"
  | "hito_mano"
  | "casa_base"
  | "modulo_escalera";

export interface PlantillaObjeto3D {
  tipo: TipoObjeto3D;
  etiqueta: string;
  categoria: "Propiedad" | "Hito Ciudadela";
  prefijo: "P" | "OBJ";
  descripcion: string;
  diseno: Partial<ParcelaDiseno>;
}

export const CATALOGO_OBJETOS_3D: PlantillaObjeto3D[] = [
  { tipo: "iglesia", etiqueta: "Iglesia", categoria: "Propiedad", prefijo: "P", descripcion: "Nave central blanca con campanario y cruz superior.", diseno: { ancho: 1.35, profundidad: 1.7, altura: 1.45, pisos: 3, tipoTecho: "dos_aguas", textura: "lisa", colorFachada: "#f8fafc", colorTecho: "#b45309", colorDetalles: "#fbbf24", colorVentanas: "#fef08a", textoMural: "IGLESIA C13", textoNeon: "IGLESIA", colorNeon: "#fbbf24", luzPropia: true, colorLuzPropia: "#fef08a", antena: true, toldo: false, vegetacion: true, mesasTerraza: false } },
  { tipo: "panaderia", etiqueta: "Panadería", categoria: "Propiedad", prefijo: "P", descripcion: "Fachada cálida con toldo y vitrina.", diseno: { ancho: 1.05, profundidad: 1.05, altura: 0.85, pisos: 2, tipoTecho: "plano", textura: "ladrillo", colorFachada: "#fef3c7", colorTecho: "#c2410c", colorDetalles: "#f59e0b", colorVentanas: "#fde68a", textoMural: "PANADERÍA", textoNeon: "PANADERÍA", colorNeon: "#f59e0b", luzPropia: true, colorLuzPropia: "#fbbf24", toldo: true, colorToldo: "#ea580c", antena: false, vegetacion: false, mesasTerraza: true } },
  { tipo: "turismo_c13", etiqueta: "Punto de Turismo Portal Comuna 13", categoria: "Propiedad", prefijo: "P", descripcion: "Módulo oficial de información turística C13.", diseno: { ancho: 1.15, profundidad: 1.1, altura: 0.95, pisos: 2, tipoTecho: "terraza_mirador", textura: "graffiti_mural", colorFachada: "#0f172a", colorTecho: "#06b6d4", colorDetalles: "#22d3ee", colorVentanas: "#67e8f9", textoMural: "TURISMO C13", textoNeon: "INFO C13", colorNeon: "#22d3ee", luzPropia: true, colorLuzPropia: "#06b6d4", toldo: true, colorToldo: "#0891b2", antena: true, vegetacion: true, mesasTerraza: false } },
  { tipo: "hospital", etiqueta: "Hospital", categoria: "Propiedad", prefijo: "P", descripcion: "Centro de salud con cruz roja luminosa.", diseno: { ancho: 1.55, profundidad: 1.4, altura: 1.35, pisos: 3, tipoTecho: "plano", textura: "lisa", colorFachada: "#f1f5f9", colorTecho: "#334155", colorDetalles: "#ef4444", colorVentanas: "#bae6fd", textoMural: "+ HOSPITAL", textoNeon: "HOSPITAL +", colorNeon: "#ef4444", luzPropia: true, colorLuzPropia: "#f87171", toldo: true, colorToldo: "#dc2626", antena: true, vegetacion: true, mesasTerraza: false } },
  { tipo: "legumbreria", etiqueta: "Legumbrería", categoria: "Propiedad", prefijo: "P", descripcion: "Local abierto con toldo verde.", diseno: { ancho: 0.95, profundidad: 1.0, altura: 0.78, pisos: 1, tipoTecho: "plano", textura: "lisa", colorFachada: "#ecfdf5", colorTecho: "#15803d", colorDetalles: "#22c55e", colorVentanas: "#bbf7d0", textoMural: "LEGUMBRERÍA", textoNeon: "FRUTAS", colorNeon: "#22c55e", luzPropia: true, colorLuzPropia: "#4ade80", toldo: true, colorToldo: "#16a34a", antena: false, vegetacion: true, mesasTerraza: false } },
  { tipo: "restaurante", etiqueta: "Restaurante", categoria: "Propiedad", prefijo: "P", descripcion: "Local gastronómico con terraza exterior.", diseno: { ancho: 1.25, profundidad: 1.25, altura: 1.05, pisos: 2, tipoTecho: "terraza_mirador", textura: "madera", colorFachada: "#7c2d12", colorTecho: "#991b1b", colorDetalles: "#fb923c", colorVentanas: "#fde68a", textoMural: "RESTAURANTE", textoNeon: "RESTAURANTE", colorNeon: "#fb923c", luzPropia: true, colorLuzPropia: "#f97316", toldo: true, colorToldo: "#b91c1c", antena: false, vegetacion: true, mesasTerraza: true } },
  { tipo: "discoteca", etiqueta: "Discoteca", categoria: "Propiedad", prefijo: "P", descripcion: "Club nocturno con neón magenta.", diseno: { ancho: 1.35, profundidad: 1.35, altura: 1.2, pisos: 2, tipoTecho: "terraza_mirador", textura: "graffiti_mural", colorFachada: "#09090b", colorTecho: "#1e1b4b", colorDetalles: "#d946ef", colorVentanas: "#e879f9", textoMural: "DISCOTECA C13", textoNeon: "CLUB 13", colorNeon: "#d946ef", intensidadNeon: 2.2, luzPropia: true, colorLuzPropia: "#e879f9", toldo: false, antena: true, vegetacion: false, mesasTerraza: true } },
  { tipo: "bar", etiqueta: "Bar", categoria: "Propiedad", prefijo: "P", descripcion: "Fachada ámbar/ladrillo con barra exterior.", diseno: { ancho: 1.05, profundidad: 1.05, altura: 0.9, pisos: 2, tipoTecho: "pergola", textura: "ladrillo", colorFachada: "#451a03", colorTecho: "#78350f", colorDetalles: "#f59e0b", colorVentanas: "#fcd34d", textoMural: "BAR C13", textoNeon: "BAR LIVE", colorNeon: "#f59e0b", luzPropia: true, colorLuzPropia: "#fbbf24", toldo: true, colorToldo: "#b45309", antena: false, vegetacion: false, mesasTerraza: true } },
  { tipo: "licorera", etiqueta: "Licorera", categoria: "Propiedad", prefijo: "P", descripcion: "Tienda de licores con franja azul.", diseno: { ancho: 0.95, profundidad: 0.95, altura: 0.8, pisos: 1, tipoTecho: "plano", textura: "lisa", colorFachada: "#1e293b", colorTecho: "#0f172a", colorDetalles: "#38bdf8", colorVentanas: "#7dd3fc", textoMural: "LICORERA", textoNeon: "LICORERA 24H", colorNeon: "#38bdf8", luzPropia: true, colorLuzPropia: "#0ea5e9", toldo: true, colorToldo: "#0369a1", antena: false, vegetacion: false, mesasTerraza: false } },
  { tipo: "tienda_regalos", etiqueta: "Tienda de Regalos", categoria: "Propiedad", prefijo: "P", descripcion: "Local colorido de recuerdos C13.", diseno: { ancho: 1.0, profundidad: 1.0, altura: 0.85, pisos: 2, tipoTecho: "dos_aguas", textura: "graffiti_mural", colorFachada: "#db2777", colorTecho: "#7e22ce", colorDetalles: "#facc15", colorVentanas: "#fde047", textoMural: "SOUVENIRS C13", textoNeon: "REGALOS C13", colorNeon: "#facc15", luzPropia: true, colorLuzPropia: "#f472b6", toldo: true, colorToldo: "#eab308", antena: false, vegetacion: true, mesasTerraza: false } },
  { tipo: "hito_mano", etiqueta: "Monumento Mano (Ciudadela)", categoria: "Hito Ciudadela", prefijo: "OBJ", descripcion: "Escultura geométrica de la mano sobre pedestal.", diseno: { ancho: 0.85, profundidad: 0.65, altura: 1.6, pisos: 3, tipoTecho: "plano", textura: "lisa", colorFachada: "#bae6fd", colorTecho: "#0f172a", colorDetalles: "#38bdf8", colorVentanas: "#e0f2fe", textoMural: "MANO C13", textoNeon: "MIRADOR MANO", colorNeon: "#38bdf8", intensidadNeon: 2.0, luzPropia: true, colorLuzPropia: "#38bdf8", toldo: false, antena: false, vegetacion: false, mesasTerraza: false } },
  { tipo: "casa_base", etiqueta: "Casa / Local Modular P-XX", categoria: "Propiedad", prefijo: "P", descripcion: "Bloque residencial/comercial numerado P-XX.", diseno: { ancho: 0.9, profundidad: 0.9, altura: 0.8, pisos: 2, tipoTecho: "dos_aguas", textura: "lisa", colorFachada: "#dc2626", colorTecho: "#7f1d1d", colorDetalles: "#fde047", colorVentanas: "#fef08a", textoMural: "C13", textoNeon: "", colorNeon: "#22d3ee", luzPropia: false, colorLuzPropia: "#f59e0b", toldo: false, antena: false, vegetacion: false, mesasTerraza: false } },
  { tipo: "modulo_escalera", etiqueta: "Módulo Escalera Eléctrica", categoria: "Hito Ciudadela", prefijo: "OBJ", descripcion: "Tramo con cubierta de arcos naranja.", diseno: { ancho: 1.15, profundidad: 1.65, altura: 0.75, pisos: 1, tipoTecho: "pergola", textura: "madera", colorFachada: "#fb923c", colorTecho: "#ea580c", colorDetalles: "#f97316", colorVentanas: "#fed7aa", textoMural: "ESCALERAS C13", textoNeon: "ESCALERAS", colorNeon: "#f97316", luzPropia: true, colorLuzPropia: "#fb923c", toldo: false, antena: false, vegetacion: false, mesasTerraza: false } },
];

export function crearParcelaDesdePlantilla(plantilla: PlantillaObjeto3D, existentes: ParcelaPropiedad[]): ParcelaPropiedad {
  const maxNum = existentes.reduce((acc, p) => Math.max(acc, p.numero), 0);
  const nuevoNum = maxNum + 1;
  const nuevoId = `${plantilla.prefijo}-${String(nuevoNum).padStart(2, "0")}`;
  const xNuevo = Number((-2.2 + (nuevoNum % 5) * 1.1).toFixed(2));
  const zClamped = Math.max(-2.5, Math.min(2.3, Number((2.1 - (Math.floor(nuevoNum / 5) % 4) * 0.9).toFixed(2))));

  const disenoBase: ParcelaDiseno = {
    ancho: 0.95, profundidad: 0.95, altura: 0.85, pisos: 2, rotacionY: 0,
    colorFachada: "#0ea5e9", colorTecho: "#1e293b", colorDetalles: "#f8fafc", colorVentanas: "#fde68a",
    rugosidad: 0.65, metalicidad: 0.12, tipoTecho: "plano", textura: "lisa",
    textoMural: `C13 · ${nuevoId}`, textoNeon: nuevoId, colorNeon: "#22d3ee", intensidadNeon: 1.5,
    luzPropia: true, colorLuzPropia: "#38bdf8", toldo: false, colorToldo: "#f97316",
    antena: false, vegetacion: false, mesasTerraza: false,
    ...plantilla.diseno,
  };

  return { id: nuevoId, numero: nuevoNum, nombreLote: `${plantilla.etiqueta} ${nuevoId}`, sector: getSectorPorZ(zClamped), x: xNuevo, z: zClamped, nodoId: null, estado: "disponible", diseno: disenoBase };
}
