'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { SuperadminGuard } from '@/components/auth/SuperadminGuard';
import { DIRECTORIO_33 } from '@/data/directorio33';
import { EMPRESAS_PARCELAS_SYNC } from '@/data/empresas-sincronizadas';
import { CATALOGO_OBJETOS_3D, crearParcelaDesdePlantilla, TipoObjeto3D } from '@/data/catalogoObjetos3D';
import PanelLedCanal247 from '@/components/multimedia/PanelLedCanal247';
import {
  esParcelaValida,
  getSectorPorZ,
  ParcelaDiseno,
  ParcelaPropiedad,
  TipoTecho,
  TipoTextura,
  useParcelas3D,
} from '@/data/parcelas3D';

const Diorama3D = dynamic(() => import('@/components/Diorama3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
      Cargando Estudio 3D...
    </div>
  ),
});

const STORAGE_RELLENO_KEY = "c13_ocultar_relleno_3d";

export default function AdminParcelasPage() {
  const {
    parcelas,
    actualizarParcela,
    agregarParcela,
    eliminarParcela,
    reemplazarTodas,
    restaurarFabrica,
  } = useParcelas3D();

  const [sensibilidad, setSensibilidad] = useState<number>(0.25);
  const [seleccionadaId, setSeleccionadaId] = useState<string>('P-01');
  const [copiarDesdeId, setCopiarDesdeId] = useState<string>('P-01');
  const [plantillaSel, setPlantillaSel] = useState<TipoObjeto3D>('iglesia');
  const [modoMoverPuntero, setModoMoverPuntero] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string>('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEliminarPropiedad = (idAEliminar: string) => {
    if (!idAEliminar) return;
    eliminarParcela(idAEliminar);
    setSeleccionadaId((prev) => {
      if (prev !== idAEliminar) return prev;
      const restante = parcelas.find((item) => item.id !== idAEliminar);
      return restante ? restante.id : "";
    });
    notificar(`Propiedad ${idAEliminar} eliminada del catálogo 3D`);
  };

  const guardarEnFirestore = async () => {
    setGuardando(true);
    try {
      // Simulación de persistencia remota (Firebase)
      await new Promise((resolve) => setTimeout(resolve, 800));
      // Reemplazar por setDoc/updateDoc en producción
      console.log('Firebase Sync: Parcelas guardadas', parcelas.length);
      notificar(`Diseño guardado en Command Center: ${parcelas.length} parcelas sincronizadas`);
    } catch (err) {
      notificar('Error al guardar en Firebase');
    } finally {
      setGuardando(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const parcelaActiva = useMemo(
    () => parcelas.find((p) => p.id === seleccionadaId) ?? parcelas[0] ?? null,
    [parcelas, seleccionadaId]
  );

  const notificar = (txt: string) => {
    setMensaje(txt);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMensaje(''), 2800);
  };

  const patchDiseno = (campo: Partial<ParcelaDiseno>) => {
    if (!parcelaActiva) return;
    actualizarParcela(parcelaActiva.id, (prev) => ({
      ...prev,
      diseno: { ...prev.diseno, ...campo },
    }));
  };

  const patchPropiedad = (campo: Partial<ParcelaPropiedad>) => {
    if (!parcelaActiva) return;
    actualizarParcela(parcelaActiva.id, (prev) => ({
      ...prev,
      ...campo,
    }));
  };

  const handleAgregarPlantillaCiudadela = () => {
    const plantilla = CATALOGO_OBJETOS_3D.find((item) => item.tipo === plantillaSel);
    if (!plantilla) return;
    const nueva = crearParcelaDesdePlantilla(plantilla, parcelas);
    agregarParcela(nueva);
    setSeleccionadaId(nueva.id);
    notificar(`${plantilla.etiqueta} creada como ${nueva.id}`);
  };

  const handleCrearParcela = () => {
    const maxNum = parcelas.reduce((acc, p) => Math.max(acc, p.numero), 0);
    const nuevoNum = maxNum + 1;
    const nuevoId = `P-${String(nuevoNum).padStart(2, '0')}`;
    const base = parcelaActiva?.diseno;
    const offsetIdx = (nuevoNum - 26) % 5;
    const xNuevo = Number((-2.2 + offsetIdx * 1.1).toFixed(2));
    const zNuevo = Number((2.1 - Math.floor((nuevoNum - 26) / 5) * 0.9).toFixed(2));
    const zClamped = Math.max(-2.5, Math.min(2.3, zNuevo));

    const nueva: ParcelaPropiedad = {
      id: nuevoId,
      numero: nuevoNum,
      nombreLote: `Propiedad ${nuevoId}`,
      sector: getSectorPorZ(zClamped),
      x: xNuevo,
      z: zClamped,
      nodoId: null,
      estado: 'disponible',
      diseno: base
        ? { ...base, textoMural: `C13 · ${nuevoId}`, textoNeon: nuevoId }
        : {
            ancho: 0.85,
            profundidad: 0.85,
            altura: 0.75,
            pisos: 2,
            rotacionY: 0,
            colorFachada: '#0ea5e9',
            colorTecho: '#1e293b',
            colorDetalles: '#f8fafc',
            colorVentanas: '#fde68a',
            rugosidad: 0.65,
            metalicidad: 0.15,
            tipoTecho: 'terraza_mirador',
            textura: 'graffiti_mural',
            textoMural: `C13 · ${nuevoId}`,
            textoNeon: nuevoId,
            colorNeon: '#22d3ee',
            intensidadNeon: 1.6,
            luzPropia: true,
            colorLuzPropia: '#38bdf8',
            toldo: true,
            colorToldo: '#f97316',
            antena: false,
            vegetacion: true,
            mesasTerraza: true,
          },
    };

    agregarParcela(nueva);
    setSeleccionadaId(nuevoId);
    notificar(`Lote ${nuevoId} creado en el catastro 3D`);
  };

  const handleClonarDiseno = () => {
    if (!parcelaActiva) return;
    const origen = parcelas.find((p) => p.id === copiarDesdeId);
    if (!origen) return;
    patchDiseno({ ...origen.diseno });
    notificar(`Diseño copiado de ${origen.id} a ${parcelaActiva.id}`);
  };

  const handleExportarJSON = () => {
    const blob = new Blob([JSON.stringify(parcelas, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catastro-parcelas-comuna13.json';
    a.click();
    URL.revokeObjectURL(url);
    notificar('Catastro JSON descargado');
  };

  const handleImportarJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          notificar('Archivo JSON inválido');
          return;
        }
        const validas = parsed.filter(esParcelaValida);
        if (validas.length > 0) {
          reemplazarTodas(validas);
          setSeleccionadaId(validas[0].id);
          notificar(`Importadas ${validas.length} parcelas`);
        } else {
          notificar('No se encontraron parcelas válidas en el JSON');
        }
      } catch {
        notificar('Archivo JSON inválido');
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <SuperadminGuard>
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Barra superior Superadmin */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-6 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950">
              SUPERADMIN STUDIO
            </span>
            <h1 className="text-lg font-bold text-white">
              Catastro y Diseño Ilimitado de Parcelas 3D ({parcelas.length} lotes)
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Haz clic sobre cualquier propiedad en la maqueta o en la lista numerada para personalizar su arquitectura en vivo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mensaje && (
            <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              {mensaje}
            </span>
          )}
          <button
            type="button"
            onClick={guardarEnFirestore}
            disabled={guardando}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold text-slate-950 ${
              guardando ? 'bg-slate-500' : 'bg-amber-500 hover:bg-amber-400'
            }`}
          >
            {guardando ? 'Guardando...' : 'Guardar Cambios Generales'}
          </button>
          <select
            value={plantillaSel}
            onChange={(e) => setPlantillaSel(e.target.value as TipoObjeto3D)}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-cyan-200"
          >
            {CATALOGO_OBJETOS_3D.map((item) => (
              <option key={item.tipo} value={item.tipo}>
                {item.categoria === "Hito Ciudadela" ? "★ " : ""}{item.etiqueta}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setModoMoverPuntero((v) => !v)} className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${modoMoverPuntero ? "bg-amber-400 text-slate-950 ring-2 ring-amber-200" : "border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"}`}>{modoMoverPuntero ? "Puntero: MOVER ACTIVO (clic piso)" : "Puntero: Mover"}</button>
          <button
            type="button"
            onClick={handleAgregarPlantillaCiudadela}
            className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            + Agregar Objeto 3D
          </button>
          <button
            type="button"
            onClick={handleCrearParcela}
            className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
          >
            + Nueva Parcela
          </button>
          <button
            type="button"
            disabled={!seleccionadaId}
            onClick={() => {
              if (!seleccionadaId) return;
              if (window.confirm(`¿Está seguro de eliminar la propiedad ${seleccionadaId} de la lista activa y del mapa 3D?`)) {
                handleEliminarPropiedad(seleccionadaId);
              }
            }}
            className="rounded-xl border border-rose-500/60 bg-rose-500/20 px-3.5 py-2 text-xs font-black text-rose-200 hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Eliminar Propiedad
          </button>
          <button
            type="button"
            onClick={handleExportarJSON}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
          >
            Exportar JSON
          </button>
          <label className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium hover:bg-slate-800">
            Importar JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImportarJSON}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              restaurarFabrica();
              notificar('Catastro restaurado a valores iniciales');
            }}
            className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-900/50"
          >
            Restaurar
          </button>
          <Link
            href="/"
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            Volver al Portal
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Visor 3D en vivo */}
        <div className="h-[520px] border-b border-slate-800 lg:col-span-7 lg:h-[calc(100vh-77px)] lg:border-b-0 lg:border-r">
          <div className="mb-2 flex items-center justify-end gap-2 text-xs">
            <span className="font-semibold text-slate-300">Sensibilidad:</span>
            {[
              { label: "Ultra (0.01)", val: 0.01 },
              { label: "Fino (0.05)", val: 0.05 },
              { label: "Normal (0.25)", val: 0.25 },
              { label: "Rapido (1.0)", val: 1.0 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setSensibilidad(opt.val)}
                className={
                  "rounded-lg px-2.5 py-1 font-bold transition " +
                  (sensibilidad === opt.val
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700")
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Diorama3D
            parcelaSeleccionadaId={parcelaActiva?.id ?? null}
            onSeleccionarParcela={(p) => setSeleccionadaId(p.id)}
            forzarMostrarParcelas modoPuntero={modoMoverPuntero} onMoverEnMapa={(coords: { x: number; z: number }) => { if (!seleccionadaId) return; actualizarParcela(seleccionadaId, (prev) => ({ ...prev, x: coords.x, z: coords.z })); notificar(`${seleccionadaId} movida a (${coords.x}, ${coords.z})`); }}
            ocultarPinesNegocio
          />
        </div>

        {/* Panel de personalización ilimitada */}
        <aside className="max-h-[calc(100vh-77px)] overflow-y-auto p-5 lg:col-span-5">
          {/* Selector numerado P-01 .. P-NN */}
          <div className="mb-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Propiedades Parceladas Numeradas
            </label>
            <div className="flex flex-wrap gap-1.5">
              {parcelas.map((p) => {
                const active = parcelaActiva?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSeleccionadaId(p.id)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-bold transition ${
                      active
                        ? 'border-amber-300 bg-amber-500 text-slate-950'
                        : p.nodoId
                          ? 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {p.id}
                  </button>
                );
              })}
            </div>
          </div>

          {parcelaActiva && (
            <div className="space-y-5">
              {/* Identidad y vinculación comercial */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-amber-400">
                    {parcelaActiva.id} · {parcelaActiva.sector}
                  </h2>
                  {parcelaActiva.numero > 25 && (
                    <button
                      type="button"
                      onClick={() => {
                        handleEliminarPropiedad(parcelaActiva.id);
                      }}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Eliminar lote
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] text-slate-400">Nombre de Propiedad</label>
                    <input
                      type="text"
                      value={parcelaActiva.nombreLote}
                      onChange={(e) => patchPropiedad({ nombreLote: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Negocio Asignado (33 nodos + 4 Firestore)</label>
                    <select
                      value={parcelaActiva.nodoId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : null;
                        patchPropiedad({
                          nodoId: val,
                          estado: val ? 'asignada' : 'disponible',
                        });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="">-- Lote disponible sin asignar --</option>
                      <optgroup label="Directorio Comuna 13 (33 nodos)">
                      {DIRECTORIO_33.map((n) => (
                        <option key={n.id} value={n.id}>
                          #{n.id} · {n.nombre} ({n.categoria})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Comercios Firestore Activos (P-39..P-42)">
                      {EMPRESAS_PARCELAS_SYNC.filter((e) => e.orden >= 21).map((e) => (
                        <option key={e.parcelaId} value={e.orden}>
                          #{e.orden} · [{e.parcelaId}] {e.nombre}
                        </option>
                      ))}
                    </optgroup>
                    </select>
                  </div>
                </div>

                {/* Posición X / Z en la ladera */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Coordenada X</span>
                      <span>{parcelaActiva.x}</span>
                    </label>
                    <input
                      type="range"
                      min={-3.6}
                      max={3.6}
                      step={sensibilidad}
                      value={parcelaActiva.x}
                      onChange={(e) => patchPropiedad({ x: Number(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Coordenada Z (Terraza)</span>
                      <span>{parcelaActiva.z}</span>
                    </label>
                    <input
                      type="range"
                      min={-2.6}
                      max={2.4}
                      step={sensibilidad}
                      value={parcelaActiva.z}
                      onChange={(e) => {
                        const nuevoZ = Number(e.target.value);
                        patchPropiedad({
                          z: nuevoZ,
                          sector: getSectorPorZ(nuevoZ),
                        });
                      }}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>
              </section>

              {/* Arquitectura y dimensiones sin límite */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Arquitectura y Volumetría
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Ancho</span>
                      <span>{parcelaActiva.diseno.ancho.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0.45}
                      max={1.8}
                      step={sensibilidad}
                      value={parcelaActiva.diseno.ancho}
                      onChange={(e) => patchDiseno({ ancho: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Profundidad</span>
                      <span>{parcelaActiva.diseno.profundidad.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0.45}
                      max={1.8}
                      step={sensibilidad}
                      value={parcelaActiva.diseno.profundidad}
                      onChange={(e) => patchDiseno({ profundidad: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Altura Base</span>
                      <span>{parcelaActiva.diseno.altura.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0.35}
                      max={2.2}
                      step={sensibilidad}
                      value={parcelaActiva.diseno.altura}
                      onChange={(e) => patchDiseno({ altura: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Niveles / Pisos</span>
                      <span>{parcelaActiva.diseno.pisos}</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={parcelaActiva.diseno.pisos}
                      onChange={(e) => patchDiseno({ pisos: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Rotación (°)</span>
                      <span>{parcelaActiva.diseno.rotacionY}°</span>
                    </label>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={parcelaActiva.diseno.rotacionY}
                      onChange={(e) => patchDiseno({ rotacionY: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Tipo de Cubierta</label>
                    <select
                      value={parcelaActiva.diseno.tipoTecho}
                      onChange={(e) =>
                        patchDiseno({ tipoTecho: e.target.value as TipoTecho })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs"
                    >
                      <option value="plano">Placa Plana Urbana</option>
                      <option value="dos_aguas">Techo a Dos Aguas</option>
                      <option value="terraza_mirador">Terraza Mirador Neón</option>
                      <option value="pergola">Pérgola Abierta</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Materiales, colores y mural procedural */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Fachada, Colores Libres y Arte Urbano
                </h3>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400">Fachada</label>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorFachada}
                      onChange={(e) => patchDiseno({ colorFachada: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Techo</label>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorTecho}
                      onChange={(e) => patchDiseno({ colorTecho: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Ventanas</label>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorVentanas}
                      onChange={(e) => patchDiseno({ colorVentanas: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Detalles</label>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorDetalles}
                      onChange={(e) => patchDiseno({ colorDetalles: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded bg-transparent"
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400">Acabado / Textura</label>
                    <select
                      value={parcelaActiva.diseno.textura}
                      onChange={(e) =>
                        patchDiseno({ textura: e.target.value as TipoTextura })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs"
                    >
                      <option value="lisa">Estuco Liso</option>
                      <option value="ladrillo">Ladrillo a la Vista</option>
                      <option value="graffiti_mural">Mural Graffiti Comuna 13</option>
                      <option value="madera">Listones de Madera</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Texto del Mural</label>
                    <input
                      type="text"
                      maxLength={16}
                      value={parcelaActiva.diseno.textoMural}
                      onChange={(e) => patchDiseno({ textoMural: e.target.value })}
                      placeholder="Ej. ARTE 13"
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Rugosidad</span>
                      <span>{parcelaActiva.diseno.rugosidad.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={sensibilidad}
                      value={parcelaActiva.diseno.rugosidad}
                      onChange={(e) => patchDiseno({ rugosidad: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-slate-400">
                      <span>Metalicidad</span>
                      <span>{parcelaActiva.diseno.metalicidad.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={sensibilidad}
                      value={parcelaActiva.diseno.metalicidad}
                      onChange={(e) => patchDiseno({ metalicidad: Number(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>
              </section>

              {/* Neón, iluminación y equipamiento */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Neón 3D, Iluminación y Mobiliario
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="text-[11px] text-slate-400">Etiqueta Letrero Neón</label>
                    <input
                      type="text"
                      maxLength={18}
                      value={parcelaActiva.diseno.textoNeon}
                      onChange={(e) => patchDiseno({ textoNeon: e.target.value })}
                      placeholder="Ej. CAFÉ MIRADOR"
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">Color Neón</label>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorNeon}
                      onChange={(e) => patchDiseno({ colorNeon: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded bg-transparent"
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                    <input
                      type="checkbox"
                      checked={parcelaActiva.diseno.toldo}
                      onChange={(e) => patchDiseno({ toldo: e.target.checked })}
                    />
                    <span>Toldo comercial</span>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorToldo}
                      onChange={(e) => patchDiseno({ colorToldo: e.target.value })}
                      className="ml-auto h-5 w-6 cursor-pointer bg-transparent"
                    />
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                    <input
                      type="checkbox"
                      checked={parcelaActiva.diseno.luzPropia}
                      onChange={(e) => patchDiseno({ luzPropia: e.target.checked })}
                    />
                    <span>Foco puntual</span>
                    <input
                      type="color"
                      value={parcelaActiva.diseno.colorLuzPropia}
                      onChange={(e) => patchDiseno({ colorLuzPropia: e.target.value })}
                      className="ml-auto h-5 w-6 cursor-pointer bg-transparent"
                    />
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                    <input
                      type="checkbox"
                      checked={parcelaActiva.diseno.vegetacion}
                      onChange={(e) => patchDiseno({ vegetacion: e.target.checked })}
                    />
                    <span>Jardín / Vegetación</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                    <input
                      type="checkbox"
                      checked={parcelaActiva.diseno.antena}
                      onChange={(e) => patchDiseno({ antena: e.target.checked })}
                    />
                    <span>Antena / Mástil</span>
                  </label>

                  <label className="col-span-2 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
                    <input
                      type="checkbox"
                      checked={parcelaActiva.diseno.mesasTerraza}
                      onChange={(e) => patchDiseno({ mesasTerraza: e.target.checked })}
                    />
                    <span>Mobiliario en terraza mirador</span>
                  </label>
                </div>
            {/* SECCION_LED_MULTIMEDIA_PARCELAS */}
            <div className="mt-4 border-t border-slate-800 pt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Pantallas LED Programables &amp; Canal Multimedia 24/7
                </span>
                <button
                  type="button"
                  onClick={() => handleEliminarPropiedad(seleccionadaId)}
                  disabled={!seleccionadaId}
                  className="rounded-lg border border-rose-500/40 bg-rose-950/70 px-2.5 py-1 text-[11px] font-bold text-rose-200 transition hover:bg-rose-900 disabled:opacity-40"
                >
                  Eliminar Propiedad
                </button>
              </div>
              <PanelLedCanal247
                nodoIdSugerido={
                  parcelas.find((item) => item.id === seleccionadaId)?.nodoId ?? null
                }
              />
            </div>

                {/* Clonar diseño desde otra parcela */}
                  <div className="mt-3 rounded-xl border border-cyan-500/30 bg-slate-950/90 p-3 text-xs space-y-2">
                    <p className="font-black uppercase text-cyan-300">Escritura Pública y Titularidad (Superadmin)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input type="text" placeholder="N° Escritura / Matrícula (ej. 001-458920)" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
                      <select className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white">
                        <option value="cliente">Titular: Propiedad Privada / Cliente</option>
                        <option value="gobierno">Titular: Gobierno / Espacio Público C13</option>
                      </select>
                    </div>
                  </div>
              </section>
            </div>
          )}
        </aside>
      </div>
    </div>
    </SuperadminGuard>
  );
}
