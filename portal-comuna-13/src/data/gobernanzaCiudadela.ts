'use client';

import { useEffect, useState } from 'react';
import { cargarParcelas } from './parcelas3D';
import { DIRECTORIO_33 } from './directorio33';

export type EstadoInfraestructura = 'operativo' | 'mantenimiento' | 'alerta';
export type EstadoServicioLote = 'activo' | 'suspendido' | 'pendiente';

export interface ServicioCiudadelaGlobal {
  id: 'energia' | 'agua_acueducto' | 'internet' | 'cable_tv' | 'basuras';
  nombre: string;
  proveedor: string;
  estado: EstadoInfraestructura;
  coberturaPorcentaje: number;
  tarifaBaseMensual: number;
  unidadMedida: string;
  observacion: string;
}

export interface PlanMembresiaCatalogo {
  id: string;
  nombre: string;
  nivel: 'Basico' | 'Comercio' | 'TurismoPro' | 'Enterprise';
  precioMensual: number;
  comisionPortalPorcentaje: number;
  incluye: string[];
  activo: boolean;
}

export interface ServicioCatalogoExtra {
  id: string;
  nombre: string;
  categoria: 'Conectividad' | 'Saneamiento' | 'Visibilidad' | 'Logistica';
  precioMensual: number;
  descripcion: string;
}

export interface PerfilAfiliadoCiudadela {
  parcelaId: string;
  nodoId: number | null;
  titularNombre: string;
  documentoONit: string;
  telefono: string;
  membresiaId: string;
  estadoCuenta: 'al_dia' | 'mora' | 'cortesia';
  serviciosPublicos: {
    energia: EstadoServicioLote;
    agua_acueducto: EstadoServicioLote;
    internet: EstadoServicioLote;
    cable_tv: EstadoServicioLote;
    basuras: EstadoServicioLote;
  };
  velocidadInternetMbps: number;
  planCable: 'Sin TV' | 'Básico HD' | 'Comercial Deportes & Turismo';
  frecuenciaBasuras: 'Diaria' | '3 veces/semana' | 'Especial Gastronomía';
  catalogoContratadoIds: string[];
  notasSuperadmin: string;
}

export interface FuncionalidadPortal {
  id: string;
  nombre: string;
  descripcion: string;
  audiencia: string;
  activo: boolean;
}

export const FUNCIONALIDADES_INICIALES: FuncionalidadPortal[] = [
  {
    id: 'func-diorama-3d',
    nombre: 'Diorama 3D Escaleras & Nodos',
    descripcion: 'Visualización interactiva 3D del territorio y los 33 nodos.',
    audiencia: 'turistas',
    activo: true,
  },
  {
    id: 'func-split-90-10',
    nombre: 'Liquidación Split 90/10',
    descripcion: 'Reparto automático 90% aliado y 10% ciudadela.',
    audiencia: 'comercios',
    activo: true,
  },
  {
    id: 'func-gobernanza-c13',
    nombre: 'Gobernanza de Ciudadela',
    descripcion: 'Control de servicios públicos, membresías y catálogo.',
    audiencia: 'comercios',
    activo: true,
  },
];

export interface EstadoGobernanzaCiudadela {
  infraestructura: ServicioCiudadelaGlobal[];
  membresias: PlanMembresiaCatalogo[];
  catalogoExtras: ServicioCatalogoExtra[];
  perfiles: PerfilAfiliadoCiudadela[];
  funcionalidades: FuncionalidadPortal[];
}

const STORAGE_KEY = 'portal_c13_gobernanza_v1';
const EVENT_NAME = 'portal_c13_gobernanza_updated';

export const INFRAESTRUCTURA_INICIAL: ServicioCiudadelaGlobal[] = [
  {
    id: 'energia',
    nombre: 'Red Eléctrica y Alumbrado Neón',
    proveedor: 'EPM / Microred Solar C13',
    estado: 'operativo',
    coberturaPorcentaje: 99,
    tarifaBaseMensual: 145000,
    unidadMedida: 'kWh',
    observacion: 'Subestación Escaleras Tramo 2 operando estable.',
  },
  {
    id: 'agua_acueducto',
    nombre: 'Agua Potable y Acueducto Ladera',
    proveedor: 'Acueducto Metropolitano C13',
    estado: 'operativo',
    coberturaPorcentaje: 97,
    tarifaBaseMensual: 98000,
    unidadMedida: 'm³',
    observacion: 'Presión óptima en terrazas 1 a 5.',
  },
  {
    id: 'internet',
    nombre: 'Internet Fibra Óptica Simétrica',
    proveedor: 'Comuna13 Fiber Mesh',
    estado: 'operativo',
    coberturaPorcentaje: 100,
    tarifaBaseMensual: 110000,
    unidadMedida: 'Mbps',
    observacion: 'Backbone principal 10 Gbps activo para pagos NFC y POS.',
  },
  {
    id: 'cable_tv',
    nombre: 'Servicio de Cable y Canal Turístico',
    proveedor: 'TeleComuna HD',
    estado: 'operativo',
    coberturaPorcentaje: 92,
    tarifaBaseMensual: 55000,
    unidadMedida: 'Canales HD',
    observacion: 'Incluye canal interno de agenda cultural y rutas.',
  },
  {
    id: 'basuras',
    nombre: 'Recolección de Basuras y Aseo Urbano',
    proveedor: 'Emvarias / EcoRuta 13',
    estado: 'operativo',
    coberturaPorcentaje: 96,
    tarifaBaseMensual: 62000,
    unidadMedida: 'Rutas/sem',
    observacion: 'Recolección nocturna 21:30 en corredor comercial.',
  },
];

export const MEMBRESIAS_INICIALES: PlanMembresiaCatalogo[] = [
  {
    id: 'mem-basico',
    nombre: 'Membresía Vecino & Emprendedor',
    nivel: 'Basico',
    precioMensual: 49000,
    comisionPortalPorcentaje: 10,
    incluye: ['Ficha en Directorio 33', 'Pin en Diorama 3D', 'Soporte básico'],
    activo: true,
  },
  {
    id: 'mem-comercio',
    nombre: 'Membresía Comercio Activo 90/10',
    nivel: 'Comercio',
    precioMensual: 129000,
    comisionPortalPorcentaje: 10,
    incluye: [
      'Pin destacado en Diorama 3D',
      'Cobros QR/NFC con split 90/10',
      'Personalización de fachada 3D',
      '100 Mbps Fibra incluidos',
    ],
    activo: true,
  },
  {
    id: 'mem-turismo',
    nombre: 'Membresía Ancla Turística & Mirador',
    nivel: 'TurismoPro',
    precioMensual: 249000,
    comisionPortalPorcentaje: 8,
    incluye: [
      'Letrero Neón 3D prioritario',
      '300 Mbps Fibra + Canal TV HD',
      'Recolección especial de basuras',
      'Posicionamiento Top en rutas',
    ],
    activo: true,
  },
];

export const CATALOGO_EXTRAS_INICIAL: ServicioCatalogoExtra[] = [
  {
    id: 'ext-wifi-mesh',
    nombre: 'Punto WiFi Turístico Mesh',
    categoria: 'Conectividad',
    precioMensual: 45000,
    descripcion: 'Portal cautivo con marca del local para visitantes.',
  },
  {
    id: 'ext-pos-nfc',
    nombre: 'Terminal Datafono NFC + Split Automático',
    categoria: 'Conectividad',
    precioMensual: 39000,
    descripcion: 'Liquidación instantánea 90% aliado / 10% ciudadela.',
  },
  {
    id: 'ext-reciclaje',
    nombre: 'Gestión de Residuos Orgánicos y Aceites',
    categoria: 'Saneamiento',
    precioMensual: 35000,
    descripcion: 'Recolección certificada para cafés, bares y restaurantes.',
  },
  {
    id: 'ext-neon-3d',
    nombre: 'Vitrina 3D Nocturna + Destacado en Mapa',
    categoria: 'Visibilidad',
    precioMensual: 59000,
    descripcion: 'Iluminación especial y prioridad en filtros de turistas.',
  },
  {
    id: 'ext-bodega',
    nombre: 'Micro-Logística y Abastecimiento Escaleras',
    categoria: 'Logistica',
    precioMensual: 75000,
    descripcion: 'Transporte de insumos hasta terrazas altas.',
  },
];

export function generarEstadoGobernanzaInicial(): EstadoGobernanzaCiudadela {
  const parcelas = cargarParcelas();
  const perfiles: PerfilAfiliadoCiudadela[] = parcelas.map((p, idx) => {
    const nodo = p.nodoId ? DIRECTORIO_33.find((n) => n.id === p.nodoId) : null;
    return {
      parcelaId: p.id,
      nodoId: p.nodoId,
      titularNombre: nodo ? nodo.nombre : `Propietario Lote ${p.id}`,
      documentoONit: `901.${String(100 + idx).padStart(3, '0')}.${String(200 + idx)}-${idx % 9}`,
      telefono: nodo?.telefono || '3104501313',
      membresiaId: nodo ? 'mem-comercio' : 'mem-basico',
      estadoCuenta: 'al_dia',
      serviciosPublicos: {
        energia: 'activo',
        agua_acueducto: 'activo',
        internet: nodo ? 'activo' : 'pendiente',
        cable_tv: idx % 3 === 0 ? 'activo' : 'suspendido',
        basuras: 'activo',
      },
      velocidadInternetMbps: nodo ? 300 : 100,
      planCable: idx % 3 === 0 ? 'Comercial Deportes & Turismo' : 'Sin TV',
      frecuenciaBasuras: nodo?.categoria === 'Comida' ? 'Diaria' : '3 veces/semana',
      catalogoContratadoIds: nodo ? ['ext-pos-nfc', 'ext-neon-3d'] : [],
      notasSuperadmin: nodo
        ? `Comercio vinculado en ${p.sector}.`
        : 'Disponible para vinculación comercial y activación de servicios.',
    };
  });

  return {
    infraestructura: INFRAESTRUCTURA_INICIAL,
    membresias: MEMBRESIAS_INICIALES,
    catalogoExtras: CATALOGO_EXTRAS_INICIAL,
    perfiles,
    funcionalidades: FUNCIONALIDADES_INICIALES,
  };
}

export function cargarGobernanza(): EstadoGobernanzaCiudadela {
  if (typeof window === 'undefined') return generarEstadoGobernanzaInicial();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = generarEstadoGobernanzaInicial();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw) as EstadoGobernanzaCiudadela;
    if (!parsed?.infraestructura || !parsed?.perfiles) {
      return generarEstadoGobernanzaInicial();
    }
    return parsed;
  } catch {
    return generarEstadoGobernanzaInicial();
  }
}

export function guardarGobernanza(data: EstadoGobernanzaCiudadela): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function useGobernanzaCiudadela() {
  const [estado, setEstado] = useState<EstadoGobernanzaCiudadela>(() =>
    generarEstadoGobernanzaInicial()
  );

  useEffect(() => {
    setEstado(cargarGobernanza());
    const sync = () => setEstado(cargarGobernanza());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const actualizarInfraestructura = (
    id: ServicioCiudadelaGlobal['id'],
    patch: Partial<ServicioCiudadelaGlobal>
  ) => {
    setEstado((prev) => {
      const next: EstadoGobernanzaCiudadela = {
        ...prev,
        infraestructura: prev.infraestructura.map((s) =>
          s.id === id ? { ...s, ...patch } : s
        ),
      };
      guardarGobernanza(next);
      return next;
    });
  };

  const actualizarPerfil = (
    parcelaId: string,
    updater: (prev: PerfilAfiliadoCiudadela) => PerfilAfiliadoCiudadela
  ) => {
    setEstado((prev) => {
      const existe = prev.perfiles.some((p) => p.parcelaId === parcelaId);
      const perfilesActualizados = existe
        ? prev.perfiles.map((p) => (p.parcelaId === parcelaId ? updater(p) : p))
        : [
            ...prev.perfiles,
            updater({
              parcelaId,
              nodoId: null,
              titularNombre: `Titular ${parcelaId}`,
              documentoONit: '901.000.000-1',
              telefono: '3000000000',
              membresiaId: 'mem-basico',
              estadoCuenta: 'al_dia',
              serviciosPublicos: {
                energia: 'activo',
                agua_acueducto: 'activo',
                internet: 'activo',
                cable_tv: 'suspendido',
                basuras: 'activo',
              },
              velocidadInternetMbps: 100,
              planCable: 'Sin TV',
              frecuenciaBasuras: '3 veces/semana',
              catalogoContratadoIds: [],
              notasSuperadmin: '',
            }),
          ];
      const next = { ...prev, perfiles: perfilesActualizados };
      guardarGobernanza(next);
      return next;
    });
  };

  const agregarMembresia = (plan: PlanMembresiaCatalogo) => {
    setEstado((prev) => {
      const next = { ...prev, membresias: [...prev.membresias, plan] };
      guardarGobernanza(next);
      return next;
    });
  };

  const actualizarMembresia = (
    id: string,
    patch: Partial<PlanMembresiaCatalogo>
  ) => {
    setEstado((prev) => {
      const next = {
        ...prev,
        membresias: prev.membresias.map((m) =>
          m.id === id ? { ...m, ...patch } : m
        ),
      };
      guardarGobernanza(next);
      return next;
    });
  };

  const agregarServicioCatalogo = (item: ServicioCatalogoExtra) => {
    setEstado((prev) => {
      const next = {
        ...prev,
        catalogoExtras: [...prev.catalogoExtras, item],
      };
      guardarGobernanza(next);
      return next;
    });
  };

  const toggleFuncionalidad = (id: string) => {
    setEstado((prev) => {
      const base = prev.funcionalidades ?? FUNCIONALIDADES_INICIALES;
      const next: EstadoGobernanzaCiudadela = {
        ...prev,
        funcionalidades: base.map((f) =>
          f.id === id ? { ...f, activo: !f.activo } : f
        ),
      };
      guardarGobernanza(next);
      return next;
    });
  };

  const restaurarGobernanza = () => {
    const init = generarEstadoGobernanzaInicial();
    guardarGobernanza(init);
    setEstado(init);
  };

  return {
    estado,
    actualizarInfraestructura,
    actualizarPerfil,
    agregarMembresia,
    actualizarMembresia,
    agregarServicioCatalogo,
    toggleFuncionalidad,
    restaurarGobernanza,
  };
}
