import { DIRECTORIO_33 } from "@/data/directorio33";
'use client';

import React, { useMemo, useState } from 'react';
import {
  Anclaje3D,
  CATALOGO_TECNOLOGIAS_3D,
  PALETA_COLORES_3D,
  EstiloAnimacionCanal,
  PRESETS_TAMANO_3D,
  TamanoPantalla3D,
  TecnologiaPantalla3D,
  TipoMedioCanal,
  TipoUnidadMultimedia,
  UnidadMultimediaCiudadela,
  useMultimediaLedCiudadela,
} from '@/data/multimediaLedCiudadela';

function resolverEmbedUrl(urlOrSrc: string): string {
  const trimmed = urlOrSrc.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const permitidos = [
      'youtube.com',
      'www.youtube.com',
      'youtu.be',
      'player.vimeo.com',
      'vimeo.com',
      'portalcomuna13.com',
      'www.portalcomuna13.com',
      'portalcomuna13.krakendigitalabs.com',
    ];
    if (!permitidos.some((d) => host === d || host.endsWith('.' + d))) {
      return '';
    }
    const ytMatch =
      trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/) ||
      trimmed.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/) ||
      trimmed.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
    if (ytMatch && ytMatch[1]) {
      return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&loop=1&playlist=${ytMatch[1]}`;
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

function esVideoDirecto(urlOrSrc: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(urlOrSrc.trim());
}

export default function PanelLedCanal247({ esSuperadmin = false, nodoIdSugerido = null }: { esSuperadmin?: boolean; nodoIdSugerido?: number | null } = {}) {
  if (!esSuperadmin) {
    return (
      <div className="mt-6 rounded-3xl border border-cyan-500/30 bg-slate-900/95 p-5 text-xs shadow-2xl">
        <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-[10px] font-black uppercase text-cyan-300">Canal Multimedia y Ofertas del Comercio</span>
        <h3 className="mt-2 text-base font-black text-white">Activación de Canal por Suscripción y Gestión de Contenidos</h3>
        <p className="mt-1 text-slate-400">El tipo y ubicación física de pantalla/letrero 3D es asignado por Superadmin. Desde aquí gestionas el pago de suscripción y el contenido que se proyecta en tu canal.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2">
            <p className="font-black text-amber-300">1. Activación de Canal y Oferta (Suscripción)</p>
            <p className="text-[11px] text-slate-300">Activa tu suscripción mensual (Básico $30.000, Premium $85.000 o Elite $150.000 COP) para transmitir tus ofertas en vivo en la ciudadela.</p>
            <a href="/perfil/servicios" className="inline-block rounded-xl bg-amber-400 px-3.5 py-2 font-black text-slate-950 hover:bg-amber-300">Gestionar Pago de Suscripción</a>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2">
            <p className="font-black text-emerald-300">2. Contenidos y Mensajes en Pantalla Asignada</p>
            <input type="text" placeholder="Mensaje promocional o menú del día en pantalla" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
            <input type="url" placeholder="URL de video YouTube o MP4 promocional" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
            <button type="button" onClick={() => alert("✓ Contenido y oferta enviados al canal asignado de tu comercio.")} className="w-full rounded-xl bg-emerald-500 px-3 py-2 font-black text-slate-950 hover:bg-emerald-400">Actualizar Contenido del Canal</button>
          </div>
        </div>
      </div>
    );
  }
  return _PanelLedCanal247Superadmin({ nodoIdSugerido });
}

function _PanelLedCanal247Superadmin({
  nodoIdSugerido,
}: {
  nodoIdSugerido?: number | null;
}) {
  const {
    estado,
    actualizarLetrero,
    agregarMensajeLed,
    toggleMensajeLed,
    eliminarMensajeLed,
    actualizarCanal247,
    agregarProgramaCanal,
    eliminarProgramaCanal,
    crearUnidad3D,
    actualizarUnidad3D,
    eliminarUnidad3D,
    restaurarMultimediaLed,
  } = useMultimediaLedCiudadela();

  const [tabEstudio, setTabEstudio] = useState<'crear' | 'modificar' | 'visualizar' | 'publicar'>('crear');
  const [unidadSeleccionadaId, setUnidadSeleccionadaId] = useState<string>('');

  const [nuevoTipo, setNuevoTipo] = useState<TipoUnidadMultimedia>('pantalla_247');
  const [nuevaTecnologia, setNuevaTecnologia] = useState<TecnologiaPantalla3D>('microled_8k');
  const [nuevoColorHex, setNuevoColorHex] = useState<string>('#22d3ee');
  const [nuevoTamano, setNuevoTamano] = useState<TamanoPantalla3D>('L');
  const [nuevaParcela, setNuevaParcela] = useState<string>('P-01');
  const [nuevoComercio, setNuevoComercio] = useState<string>('');
  const [nuevoTexto, setNuevoTexto] = useState<string>('');
  const [nuevaUrlMedia, setNuevaUrlMedia] = useState<string>('');
  const [nuevoAnclaje, setNuevoAnclaje] = useState<Anclaje3D>('fachada_frontal');
  const [posX, setPosX] = useState<number>(0);
  const [posY, setPosY] = useState<number>(0.12);
  const [posZ, setPosZ] = useState<number>(0.02);
  const [rotY, setRotY] = useState<number>(0);
  const [anchoCustom, setAnchoCustom] = useState<number>(PRESETS_TAMANO_3D.L.ancho);
  const [altoCustom, setAltoCustom] = useState<number>(PRESETS_TAMANO_3D.L.alto);
  const [tarifaCop, setTarifaCop] = useState<number>(280000);
  const [publicarInmediato, setPublicarInmediato] = useState<boolean>(true);

  const letreroInicialId = useMemo(() => {
    if (nodoIdSugerido) {
      const encontrado = estado.letreros.find((l) => l.nodoId === nodoIdSugerido);
      if (encontrado) return encontrado.id;
    }
    return estado.letreros[0]?.id ?? '';
  }, [estado.letreros, nodoIdSugerido]);

  const [letreroId, setLetreroId] = useState<string>(letreroInicialId);
  const [nuevoMsgTexto, setNuevoMsgTexto] = useState('');
  const [nuevoMsgFranja, setNuevoMsgFranja] = useState('Todo el día');

  const [progTitulo, setProgTitulo] = useState('');
  const [progTipo, setProgTipo] = useState<TipoMedioCanal>('video');
  const [progUrl, setProgUrl] = useState('');
  const [progAnim, setProgAnim] = useState<EstiloAnimacionCanal>('ondas_neon');
  const [progHorario, setProgHorario] = useState('00:00 - 24:00');

  const unidades = estado.unidades3D || [];
  const unidadActiva: UnidadMultimediaCiudadela | null = useMemo(() => {
    if (unidadSeleccionadaId) {
      const found = unidades.find((u) => u.id === unidadSeleccionadaId);
      if (found) return found;
    }
    return unidades[0] || null;
  }, [unidades, unidadSeleccionadaId]);

  const letreroActual =
    estado.letreros.find((l) => l.id === letreroId) || estado.letreros[0] || null;

  const programaActivo =
    estado.canal247.programacion.find((p) => p.id === estado.canal247.programaActivoId) ||
    estado.canal247.programacion[0] ||
    null;

  const embedActivo = programaActivo?.urlOrSrc ? resolverEmbedUrl(programaActivo.urlOrSrc) : '';
  const videoDirectoActivo = programaActivo?.urlOrSrc ? esVideoDirecto(programaActivo.urlOrSrc) : false;

  const aplicarPresetTamano = (t: TamanoPantalla3D) => {
    setNuevoTamano(t);
    setAnchoCustom(PRESETS_TAMANO_3D[t].ancho);
    setAltoCustom(PRESETS_TAMANO_3D[t].alto);
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-slate-950 via-[#091226] to-slate-950 p-4 shadow-[0_0_45px_rgba(6,182,212,0.16)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-gradient-to-r from-cyan-400 to-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-slate-950">
                STUDIO 3D TOKIO
              </span>
              <span className="text-[11px] font-bold text-cyan-300">
                Superadmin · Todas las Tecnologías y Tamaños
              </span>
            </div>
            <h3 className="mt-1 text-base font-black text-white sm:text-lg">
              Estudio de Pantallas Publicitarias 3D &amp; Vallas Neón
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
              {unidades.filter((u) => u.encendido && u.planActivo && u.publicado !== false).length}{' '}
              Publicadas en 3D
            </span>
            <button
              type="button"
              onClick={restaurarMultimediaLed}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400"
            >
              Restaurar Modelos Tokio
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'crear', step: '01', label: 'Crear Medio', desc: 'Tecnología y tamaño' },
            { id: 'modificar', step: '02', label: 'Modificar 3D', desc: 'Posición, giro y escala' },
            { id: 'visualizar', step: '03', label: 'Visualizar HD', desc: 'Monitor en vivo' },
            { id: 'publicar', step: '04', label: 'Publicar & Pagar', desc: 'Activar en maqueta' },
          ].map((tab) => {
            const activo = tabEstudio === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTabEstudio(tab.id as typeof tabEstudio)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  activo
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-cyan-400">PASO {tab.step}</span>
                  {activo && <span className="h-2 w-2 rounded-full bg-cyan-400" />}
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-white">{tab.label}</div>
                <div className="text-[10px] text-slate-400">{tab.desc}</div>
              </button>
            );
          })}
        </div>

        {tabEstudio === 'crear' && (
          <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="text-[11px] font-semibold text-slate-300">
                Formato de Unidad
                <select
                  value={nuevoTipo}
                  onChange={(e) => setNuevoTipo(e.target.value as TipoUnidadMultimedia)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  <option value="pantalla_247">������ Pantalla Multimedia 24/7 (Video / Live)</option>
                  <option value="letrero_led">⚡⚡ Letrero Neón LED (Marquesina HD)</option>
                </select>
              </label>

              <label className="text-[11px] font-semibold text-slate-300">
                Tecnología de Visualización
                <select
                  value={nuevaTecnologia}
                  onChange={(e) => setNuevaTecnologia(e.target.value as TecnologiaPantalla3D)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-cyan-200"
                >
                  {Object.entries(CATALOGO_TECNOLOGIAS_3D).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label} ({val.badge})
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-[11px] font-semibold text-slate-300">
                Tamaño Predefinido (S → XXL)
                <select
                  value={nuevoTamano}
                  onChange={(e) => aplicarPresetTamano(e.target.value as TamanoPantalla3D)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-amber-300"
                >
                  {Object.entries(PRESETS_TAMANO_3D).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label} ({val.ancho}m × {val.alto}m)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="text-[11px] font-semibold text-slate-300">
                Propiedad / Parcela / Metrocable
                <div className="mt-1 flex gap-1.5">
                  <select
                    value={nuevaParcela}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNuevaParcela(val);
                      if (val === 'MC-01') {
                        setNuevoAnclaje('cabina_metrocable');
                        setNuevoComercio('Metrocable Comuna 13');
                        setPosY(1.45);
                      } else if (val === 'DRON-01') {
                        setNuevoTipo('dron_publicitario');
                        setNuevoAnclaje('vuelo_dron_aereo');
                        setPosY(2.1);
                      }
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="MC-01">��� MC-01 · Metrocable Comuna 13</option>
                    <option value="DRON-01">��� DRON-01 · Flota Aérea Publicitaria</option>
                    {Array.from({ length: 25 }, (_, i) => {
                      const code = `P-${String(i + 1).padStart(2, '0')}`;
                      return (
                        <option key={code} value={code}>
                          ��� {code} · Propiedad Ciudadela
                        </option>
                      );
                    })}
                  </select>
                </div>
              </label>

              <label className="text-[11px] font-semibold text-slate-300">
                Comercio o Marca Anunciante
                <input
                  type="text"
                  value={nuevoComercio}
                  onChange={(e) => setNuevoComercio(e.target.value)}
                  placeholder="Ej: Mirador Sky 13"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                />
              </label>

              <label className="text-[11px] font-semibold text-slate-300">
                Anclaje Arquitectónico 3D
                <select
                  value={nuevoAnclaje}
                  onChange={(e) => setNuevoAnclaje(e.target.value as Anclaje3D)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  <option value="fachada_frontal">Fachada Frontal Principal</option>
                  <option value="azotea_techo">Corona / Azotea de Edificio</option>
                  <option value="lateral_izquierdo">Muro Lateral Izquierdo</option>
                  <option value="lateral_derecho">Muro Lateral Derecho</option>
                  <option value="voladizo_calle">Voladizo Aéreo hacia Calle</option>
                  <option value="totem_suelo">Tótem Independiente en Suelo</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="text-[11px] font-semibold text-slate-300">
                Mensaje Principal en Pantalla HD
                <input
                  type="text"
                  value={nuevoTexto}
                  onChange={(e) => setNuevoTexto(e.target.value)}
                  placeholder="Ej: EXPERIENCIA GRAFFITI & MIRADOR 360°"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                />
              </label>

              <label className="text-[11px] font-semibold text-slate-300">
                URL de Video (YouTube / MP4) o Stream
                <input
                  type="text"
                  value={nuevaUrlMedia}
                  onChange={(e) => setNuevaUrlMedia(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-cyan-200"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300">
                  ��� Paleta de Color Neón &amp; Emisión LED
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PALETA_COLORES_3D.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.nombre}
                      onClick={() => setNuevoColorHex(c.hex)}
                      style={{
                        backgroundColor: c.hex,
                        boxShadow: nuevoColorHex === c.hex ? `0 0 12px ${c.hex}` : 'none',
                      }}
                      className={`h-6 w-6 rounded-full border-2 transition ${
                        nuevoColorHex === c.hex ? 'scale-110 border-white' : 'border-slate-900 opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={nuevoColorHex}
                    onChange={(e) => setNuevoColorHex(e.target.value)}
                    title="Color personalizado"
                    className="h-6 w-7 cursor-pointer rounded border border-slate-700 bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              <label className="text-[10px] text-slate-400">
                Eje X
                <input
                  type="number"
                  step="0.05"
                  value={posX}
                  onChange={(e) => setPosX(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Posición
                <input
                  type="number"
                  step="0.05"
                  value={posY}
                  onChange={(e) => setPosY(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Prof. Z
                <input
                  type="number"
                  step="0.05"
                  value={posZ}
                  onChange={(e) => setPosZ(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Giro Y (°)
                <input
                  type="number"
                  step="15"
                  value={rotY}
                  onChange={(e) => setRotY(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Ancho (m)
                <input
                  type="number"
                  step="0.05"
                  min="0.2"
                  max="3.0"
                  value={anchoCustom}
                  onChange={(e) => setAnchoCustom(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Alto (m)
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="2.0"
                  value={altoCustom}
                  onChange={(e) => setAltoCustom(Number(e.target.value))}
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={publicarInmediato}
                    onChange={(e) => setPublicarInmediato(e.target.checked)}
                  />
                  Publicar inmediatamente en Diorama 3D
                </label>
                <div className="flex items-center gap-1 text-xs text-amber-300">
                  <span>Tarifa/mes COP:</span>
                  <input
                    type="number"
                    step="10000"
                    value={tarifaCop}
                    onChange={(e) => setTarifaCop(Number(e.target.value))}
                    className="w-28 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-amber-300"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nombre = nuevoComercio.trim() || `Comercio ${nuevaParcela}`;
                  crearUnidad3D({
                    parcelaId: nuevaParcela || 'P-01',
                    comercioNombre: nombre,
                    tipo: nuevoTipo,
                    colorHex: nuevoColorHex,
                    tecnologia: nuevaTecnologia,
                    tamanoPreset: nuevoTamano,
                    textoMarquesina: nuevoTexto.trim() || nombre.toUpperCase(),
                    streamUrlOrAnimacion: nuevaUrlMedia.trim() || 'ondas_neon',
                    anclaje: nuevoAnclaje,
                    posicion3D: { x: posX, y: posY, z: posZ },
                    rotacion: { x: 0, y: rotY, z: 0 },
                    escala: { ancho: anchoCustom, alto: altoCustom },
                    publicado: publicarInmediato,
                    encendido: publicarInmediato,
                    planActivo: true,
                    estadoPago: 'pagado',
                    tarifaMensualCop: tarifaCop || 250000,
                    fechaVencimiento: '2027-01-31',
                  });
                  setNuevoTexto('');
                  setTabEstudio('visualizar');
                }}
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-black text-slate-950 shadow-lg transition hover:brightness-110"
              >
                + Crear Medio y Previsualizar
              </button>
            </div>
          </div>
        )}

        {tabEstudio === 'modificar' && unidadActiva && (
          <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-cyan-300">
                Editando: {unidadActiva.parcelaId} · {unidadActiva.comercioNombre}
              </span>
              <select
                value={unidadActiva.id}
                onChange={(e) => setUnidadSeleccionadaId(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              >
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.parcelaId} · {u.comercioNombre} ({u.tipo})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={unidadActiva.comercioNombre}
                onChange={(e) =>
                  actualizarUnidad3D(unidadActiva.id, { comercioNombre: e.target.value })
                }
                placeholder="Nombre Comercio"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={unidadActiva.textoMarquesina || ''}
                onChange={(e) =>
                  actualizarUnidad3D(unidadActiva.id, { textoMarquesina: e.target.value })
                }
                placeholder="Texto Marquesina HD"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={unidadActiva.streamUrlOrAnimacion || ''}
                onChange={(e) =>
                  actualizarUnidad3D(unidadActiva.id, { streamUrlOrAnimacion: e.target.value })
                }
                placeholder="URL Video YouTube / MP4"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-cyan-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <select
                value={unidadActiva.tecnologia || 'microled_8k'}
                onChange={(e) =>
                  actualizarUnidad3D(unidadActiva.id, {
                    tecnologia: e.target.value as TecnologiaPantalla3D,
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-cyan-200"
              >
                {Object.entries(CATALOGO_TECNOLOGIAS_3D).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>

              <select
                value={unidadActiva.anclaje}
                onChange={(e) =>
                  actualizarUnidad3D(unidadActiva.id, { anclaje: e.target.value as Anclaje3D })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="fachada_frontal">Fachada Frontal</option>
                <option value="azotea_techo">Azotea / Techo</option>
                <option value="lateral_izquierdo">Lateral Izquierdo</option>
                <option value="lateral_derecho">Lateral Derecho</option>
                <option value="voladizo_calle">Voladizo hacia Calle</option>
                <option value="totem_suelo">Tótem en Suelo</option>
              </select>

              <div className="flex items-center gap-1.5">
                {PALETA_COLORES_3D.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.nombre}
                    onClick={() => actualizarUnidad3D(unidadActiva.id, { colorHex: c.hex })}
                    style={{ backgroundColor: c.hex }}
                    className={`h-5 w-5 rounded-full border ${
                      (unidadActiva.colorHex || '#22d3ee') === c.hex ? 'scale-110 border-white' : 'border-slate-800'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={unidadActiva.colorHex || '#22d3ee'}
                  onChange={(e) => actualizarUnidad3D(unidadActiva.id, { colorHex: e.target.value })}
                  className="h-5 w-6 cursor-pointer rounded border border-slate-700 bg-transparent"
                />
              </div>

              <div className="flex gap-1">
                {(['S', 'M', 'L', 'XL', 'XXL'] as TamanoPantalla3D[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      actualizarUnidad3D(unidadActiva.id, {
                        tamanoPreset: sz,
                        escala: {
                          ancho: PRESETS_TAMANO_3D[sz].ancho,
                          alto: PRESETS_TAMANO_3D[sz].alto,
                        },
                      })
                    }
                    className="flex-1 rounded border border-slate-700 bg-slate-950 py-1 text-[10px] font-bold text-amber-300 hover:border-amber-400"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              <label className="text-[10px] text-slate-400">
                X
                <input
                  type="number"
                  step="0.05"
                  value={unidadActiva.posicion3D.x}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      posicion3D: { ...unidadActiva.posicion3D, x: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Y
                <input
                  type="number"
                  step="0.05"
                  value={unidadActiva.posicion3D.y}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      posicion3D: { ...unidadActiva.posicion3D, y: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Z
                <input
                  type="number"
                  step="0.05"
                  value={unidadActiva.posicion3D.z}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      posicion3D: { ...unidadActiva.posicion3D, z: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Giro °
                <input
                  type="number"
                  step="15"
                  value={unidadActiva.rotacion.y}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      rotacion: { ...unidadActiva.rotacion, y: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Ancho
                <input
                  type="number"
                  step="0.05"
                  value={unidadActiva.escala.ancho}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      escala: { ...unidadActiva.escala, ancho: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
              <label className="text-[10px] text-slate-400">
                Alto
                <input
                  type="number"
                  step="0.05"
                  value={unidadActiva.escala.alto}
                  onChange={(e) =>
                    actualizarUnidad3D(unidadActiva.id, {
                      escala: { ...unidadActiva.escala, alto: Number(e.target.value) },
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                />
              </label>
            </div>
          </div>
        )}

        {tabEstudio === 'visualizar' && unidadActiva && (
          <div className="mt-4 rounded-xl border border-cyan-500/40 bg-slate-950 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500 px-2 py-0.5 text-[10px] font-black text-slate-950">
                  MONITOR HD PREVIO
                </span>
                <span className="text-xs font-bold text-white">
                  {unidadActiva.parcelaId} · {unidadActiva.comercioNombre}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  actualizarUnidad3D(unidadActiva.id, {
                    publicado: true,
                    encendido: true,
                    planActivo: true,
                    estadoPago: 'pagado',
                  });
                  setTabEstudio('publicar');
                }}
                className="rounded-lg bg-emerald-400 px-3 py-1 text-xs font-black text-slate-950 hover:bg-emerald-300"
              >
                ������ Publicar Ahora en Maqueta 3D
              </button>
            </div>

            {unidadActiva.streamUrlOrAnimacion &&
            resolverEmbedUrl(unidadActiva.streamUrlOrAnimacion) ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-cyan-500/40 bg-black">
                <iframe
                  src={resolverEmbedUrl(unidadActiva.streamUrlOrAnimacion)}
                  title={unidadActiva.comercioNombre}
                  className="h-full w-full"
                  allow="autoplay; encrypted-media; fullscreen"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-cyan-400/60 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 px-6 py-8 text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300">
                  {CATALOGO_TECNOLOGIAS_3D[unidadActiva.tecnologia || 'microled_8k'].label} ·{' '}
                  {unidadActiva.escala.ancho}m × {unidadActiva.escala.alto}m
                </span>
                <div
                  style={{
                    color: unidadActiva.colorHex || '#ffffff',
                    textShadow: `0 0 18px ${unidadActiva.colorHex || '#22d3ee'}`,
                  }}
                  className="mt-2 text-xl font-black sm:text-3xl"
                >
                  {unidadActiva.textoMarquesina || unidadActiva.comercioNombre}
                </div>
                <span className="mt-2 text-[11px] text-amber-300">
                  Anclaje: {unidadActiva.anclaje} · Parcela {unidadActiva.parcelaId}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Inventario de Pantallas y Vallas 3D ({unidades.length})
            </span>
          </div>

          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {unidades.map((u) => {
              const publicada = u.encendido && u.planActivo && u.publicado !== false;
              const tech = CATALOGO_TECNOLOGIAS_3D[u.tecnologia || 'microled_8k'];
              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold text-white">
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                        {u.parcelaId}
                      </span>
                      <span className="truncate">{u.comercioNombre}</span>
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[9px] text-cyan-300">
                        {tech.badge} · {u.escala.ancho}×{u.escala.alto}m
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      {u.textoMarquesina} · {u.anclaje}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setUnidadSeleccionadaId(u.id);
                        setTabEstudio('visualizar');
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-200 hover:border-cyan-400"
                    >
                      ���️���️ Ver
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUnidadSeleccionadaId(u.id);
                        setTabEstudio('modificar');
                      }}
                      className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 px-2 py-1 text-[10px] font-bold text-cyan-200 hover:bg-cyan-900"
                    >
                      ✏️ Modificar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        actualizarUnidad3D(u.id, {
                          publicado: !publicada,
                          encendido: !publicada,
                          planActivo: true,
                          estadoPago: 'pagado',
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-black ${
                        publicada
                          ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                          : 'border border-amber-400/50 bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {publicada ? '������ Publicada 3D' : '⏸️⏸️ Borrador (Publicar)'}
                    </button>

                    <button
                      type="button"
                      onClick={() => eliminarUnidad3D(u.id)}
                      className="rounded-lg border border-rose-500/40 bg-rose-950/80 px-2 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-900"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-black text-white">Letreros LED Programables</h4>
              <p className="text-xs text-slate-400">
                Mensajes rotativos y velocidad de marquesina por comercio.
              </p>
            </div>
            {letreroActual && (
              <button
                type="button"
                onClick={() =>
                  actualizarLetrero(letreroActual.id, { encendido: !letreroActual.encendido })
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-black ${
                  letreroActual.encendido
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {letreroActual.encendido ? 'LED Encendido' : 'LED Apagado'}
              </button>
            )}
          </div>

          {letreroActual && (
            <div className="mt-3 space-y-3">
              <select
                value={letreroActual.id}
                onChange={(e) => setLetreroId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              >
                {estado.letreros.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.parcelaId} · {l.nombreComercio}
                  </option>
                ))}
              </select>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={nuevoMsgTexto}
                  onChange={(e) => setNuevoMsgTexto(e.target.value)}
                  placeholder="Escribir mensaje programado..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={nuevoMsgFranja}
                  onChange={(e) => setNuevoMsgFranja(e.target.value)}
                  placeholder="Horario"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 sm:w-28"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!nuevoMsgTexto.trim()) return;
                    agregarMensajeLed(letreroActual.id, nuevoMsgTexto.trim(), nuevoMsgFranja);
                    setNuevoMsgTexto('');
                  }}
                  className="shrink-0 rounded-lg bg-amber-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  + Programar
                </button>
              </div>

              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {letreroActual.mensajes.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold text-white">{m.texto}</div>
                      <div className="text-[10px] text-slate-400">{m.franjaHoraria}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleMensajeLed(letreroActual.id, m.id)}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          m.activo
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {m.activo ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarMensajeLed(letreroActual.id, m.id)}
                        className="rounded bg-rose-950 px-2 py-0.5 text-[10px] font-bold text-rose-300"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-black text-white">Canal Multimedia 24/7</h4>
              <p className="text-xs text-slate-400">
                Reproducción continua de YouTube, MP4 directo o señal de ciudadela.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                actualizarCanal247({ encendido247: !estado.canal247.encendido247 })
              }
              className={`rounded-full px-3 py-1 text-[11px] font-black ${
                estado.canal247.encendido247
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {estado.canal247.encendido247 ? '24/7 EN VIVO' : 'CANAL PAUSADO'}
            </button>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-cyan-500/30 bg-black">
            {videoDirectoActivo && programaActivo?.urlOrSrc ? (
              <video
                src={programaActivo.urlOrSrc}
                autoPlay
                muted
                loop
                controls
                className="aspect-video w-full object-cover"
              />
            ) : embedActivo ? (
              <div className="aspect-video w-full">
                <iframe
                  src={embedActivo}
                  title={programaActivo?.titulo || 'Canal 24/7'}
                  className="h-full w-full"
                  allow="autoplay; encrypted-media; fullscreen"
                />
              </div>
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-cyan-950/40 to-slate-950 p-4 text-center">
                <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  SEÑAL 24/7 · {programaActivo?.animacion || 'ondas_neon'}
                </span>
                <div className="mt-2 text-sm font-black text-white">
                  {programaActivo?.titulo || 'Señal Ciudadela Comuna 13'}
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Pega una URL de YouTube o MP4 abajo y pulsa Agregar para emitir video en vivo.
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 max-h-32 space-y-1.5 overflow-y-auto pr-1">
            {estado.canal247.programacion.map((prog) => {
              const alAire = prog.id === programaActivo?.id;
              return (
                <div
                  key={prog.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                    alAire
                      ? 'border-cyan-400/60 bg-cyan-950/30'
                      : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-white">{prog.titulo}</div>
                    <div className="truncate text-[10px] text-slate-400">
                      {prog.tipo.toUpperCase()} · {prog.horario247}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => actualizarCanal247({ programaActivoId: prog.id })}
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        alAire ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-200'
                      }`}
                    >
                      {alAire ? 'AL AIRE' : 'Emitir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarProgramaCanal(prog.id)}
                      className="rounded bg-rose-950 px-2 py-0.5 text-[10px] font-bold text-rose-300"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={progTitulo}
                onChange={(e) => setProgTitulo(e.target.value)}
                placeholder="Título del programa o video..."
                className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
              <select
                value={progTipo}
                onChange={(e) => setProgTipo(e.target.value as TipoMedioCanal)}
                className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="video">Video YouTube / MP4</option>
                <option value="url">URL Web / Transmisión</option>
                <option value="animacion">Animación 24/7</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={progUrl}
                onChange={(e) => setProgUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-cyan-200 sm:col-span-2"
              />
              <input
                type="text"
                value={progHorario}
                onChange={(e) => setProgHorario(e.target.value)}
                placeholder="00:00 - 24:00"
                className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            {progTipo === 'animacion' && (
              <select
                value={progAnim}
                onChange={(e) => setProgAnim(e.target.value as EstiloAnimacionCanal)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="ondas_neon">Ondas Neón Ciudadela</option>
                <option value="escaleras_pulso">Escaleras Eléctricas Pulso</option>
                <option value="ruta_33_nodos">Ruta 33 Nodos Comuna 13</option>
              </select>
            )}

            <button
              type="button"
              onClick={() => {
                if (!progTitulo.trim() && !progUrl.trim()) return;
                const tipoDetectado: TipoMedioCanal =
                  progUrl.trim() && progTipo === 'animacion' ? 'video' : progTipo;
                agregarProgramaCanal({
                  titulo: progTitulo.trim() || "Transmisión en Vivo Comuna 13",
                  tipo: tipoDetectado,
                  urlOrSrc: progUrl.trim(),
                  animacion: progAnim,
                  duracionMinutos: 15,
                  horario247: progHorario.trim() || "00:00 - 24:00",
                  activo: true,
                });
                setProgTitulo('');
                setProgUrl('');
              }}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 py-2 text-xs font-black text-slate-950 transition hover:brightness-110"
            >
              + Agregar y Emitir en Canal 24/7
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
