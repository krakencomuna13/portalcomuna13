'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  EstiloAnimacionCanal,
  ProgramaCanal247,
  TipoMedioCanal,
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
    ];
    if (!permitidos.some((d) => host === d || host.endsWith('.' + d))) {
      return '';
    }
    const ytMatch =
      trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/) ||
      trimmed.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/);
    if (ytMatch && ytMatch[1]) {
      return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&loop=1`;
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

function esVideoDirecto(urlOrSrc: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(urlOrSrc.trim());
}

export default function PanelLedCanal247({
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
    eliminarLetrero,
    restaurarMultimediaLed,
  } = useMultimediaLedCiudadela();

  const letreroInicialId = useMemo(() => {
    if (nodoIdSugerido) {
      const match = estado.letreros.find((l) => l.nodoId === nodoIdSugerido);
      if (match) return match.id;
    }
    return estado.letreros[0]?.id ?? '';
  }, [estado.letreros, nodoIdSugerido]);

  const [letreroActivoId, setLetreroActivoId] = useState<string>(letreroInicialId);
  const [nuevoMensaje, setNuevoMensaje] = useState<string>('');
  const [franjaMensaje, setFranjaMensaje] = useState<string>('Todo el día');
  const [indiceCarrusel, setIndiceCarrusel] = useState<number>(0);

  const [tituloProg, setTituloProg] = useState<string>('');
  const [tipoProg, setTipoProg] = useState<TipoMedioCanal>('animacion');
  const [urlProg, setUrlProg] = useState<string>('');
  const [animProg, setAnimProg] = useState<EstiloAnimacionCanal>('escaleras_pulso');
  const [horarioProg, setHorarioProg] = useState<string>('00:00 - 24:00 · Continuo');

  useEffect(() => {
    if (letreroInicialId) setLetreroActivoId(letreroInicialId);
  }, [letreroInicialId]);

  const letreroActual = useMemo(
    () => estado.letreros.find((l) => l.id === letreroActivoId) ?? estado.letreros[0],
    [estado.letreros, letreroActivoId]
  );

  const mensajesActivos = useMemo(
    () => (letreroActual ? letreroActual.mensajes.filter((m) => m.activo) : []),
    [letreroActual]
  );

  useEffect(() => {
    setIndiceCarrusel(0);
    if (!letreroActual || !letreroActual.encendido || mensajesActivos.length <= 1) return;
    const ms = Math.max(2500, (letreroActual.rotacionSegundos || 6) * 1000);
    const id = setInterval(() => {
      setIndiceCarrusel((prev) => (prev + 1) % mensajesActivos.length);
    }, ms);
    return () => clearInterval(id);
  }, [letreroActual, mensajesActivos.length]);

  const programaActivo: ProgramaCanal247 | undefined = useMemo(() => {
    const lista = estado.canal247.programacion;
    return (
      lista.find((p) => p.id === estado.canal247.programaActivoId) ||
      lista.find((p) => p.activo) ||
      lista[0]
    );
  }, [estado.canal247]);

  const textoEnPantalla = !letreroActual?.encendido
    ? 'LETRERO LED APAGADO'
    : mensajesActivos[indiceCarrusel]?.texto ||
      'PORTAL COMUNA 13 · ESCALERAS ELÉCTRICAS';

  const duracionAnim =
    letreroActual?.velocidadMarquesina === 'rapida'
      ? '7s'
      : letreroActual?.velocidadMarquesina === 'media'
        ? '12s'
        : '18s';

  const handleCrearPrograma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tituloProg.trim()) return;
    agregarProgramaCanal({
      titulo: tituloProg.trim(),
      tipo: tipoProg,
      urlOrSrc: urlProg.trim(),
      animacion: animProg,
      duracionMinutos: 45,
      horario247: horarioProg.trim() || '00:00 - 24:00 · Continuo',
      activo: true,
    });
    setTituloProg('');
    setUrlProg('');
  };

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white">Letreros LED Programables</h2>
            <p className="text-xs text-slate-400">
              Mensajes programables, rotación automática, color neón y velocidad de marquesina.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {letreroActual && (
              <button
                type="button"
                onClick={() => eliminarLetrero(letreroActual.id)}
                className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/70"
              >
                Eliminar Letrero
              </button>
            )}
            <button
              type="button"
              onClick={restaurarMultimediaLed}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
          >
              Restaurar LED/Canal
            </button>
          </div>
        </div>

        {letreroActual && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] text-slate-400">Comercio / Pantalla LED</label>
                <select
                  value={letreroActual.id}
                  onChange={(e) => setLetreroActivoId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                >
                  {estado.letreros.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.parcelaId} · {l.nombreComercio}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    actualizarLetrero(letreroActual.id, {
                      encendido: !letreroActual.encendido,
                    })
                  }
                  className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    letreroActual.encendido
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'border border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  {letreroActual.encendido ? 'LED Encendido' : 'LED Apagado'}
                </button>
                <input
                  type="color"
                  aria-label="Color neón del letrero"
                  value={letreroActual.colorNeon}
                  onChange={(e) =>
                    actualizarLetrero(letreroActual.id, { colorNeon: e.target.value })
                  }
                  className="h-8 w-11 cursor-pointer rounded border border-slate-700 bg-slate-950 p-0.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400">Velocidad Marquesina</label>
                <select
                  value={letreroActual.velocidadMarquesina}
                  onChange={(e) =>
                    actualizarLetrero(letreroActual.id, {
                      velocidadMarquesina: e.target.value as 'lenta' | 'media' | 'rapida',
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="lenta">Lenta (18s)</option>
                  <option value="media">Media (12s)</option>
                  <option value="rapida">Rápida (7s)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Rotación (segundos)</label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={letreroActual.rotacionSegundos}
                  onChange={(e) =>
                    actualizarLetrero(letreroActual.id, {
                      rotacionSegundos: Math.max(2, Number(e.target.value) || 6),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-black px-4 py-3">
              <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-500">
                <span>Matriz LED · {letreroActual.parcelaId}</span>
                <span>{mensajesActivos.length} mensaje(s) activo(s)</span>
              </div>
              <div className="relative overflow-hidden whitespace-nowrap">
                <span
                  style={{
                    color: letreroActual.encendido ? letreroActual.colorNeon : '#64748b',
                    textShadow: letreroActual.encendido
                      ? `0 0 10px ${letreroActual.colorNeon}`
                      : 'none',
                    animation: letreroActual.encendido
                      ? `marqueeLedC13 ${duracionAnim} linear infinite`
                      : 'none',
                  }}
                  className="inline-block font-mono text-sm font-extrabold tracking-wide"
                >
                  {textoEnPantalla}
                </span>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!nuevoMensaje.trim()) return;
                agregarMensajeLed(letreroActual.id, nuevoMensaje, franjaMensaje);
                setNuevoMensaje('');
              }}
              className="grid grid-cols-1 gap-2 sm:grid-cols-12"
            >
              <input
                type="text"
                maxLength={90}
                value={nuevoMensaje}
                onChange={(e) => setNuevoMensaje(e.target.value)}
                placeholder="Escribir mensaje programable para el letrero LED..."
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white sm:col-span-6"
              />
              <input
                type="text"
                maxLength={28}
                value={franjaMensaje}
                onChange={(e) => setFranjaMensaje(e.target.value)}
                placeholder="Franja / horario"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white sm:col-span-3"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 sm:col-span-3"
              >
                + Programar
              </button>
            </form>

            <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
              {letreroActual.mensajes.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{m.texto}</p>
                    <p className="text-[10px] text-slate-400">{m.franjaHoraria}</p>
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
                      className="rounded bg-rose-950/60 px-2 py-0.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-900/60"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white">Canal Multimedia 24/7</h2>
            <p className="text-xs text-slate-400">
              Transmisión continua con video, URL externa o animaciones visuales de la ciudadela.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              actualizarCanal247({
                encendido247: !estado.canal247.encendido247,
              })
            }
            className={`rounded-lg px-3 py-1 text-xs font-bold ${
              estado.canal247.encendido247
                ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                : 'border border-slate-700 bg-slate-800 text-slate-300'
            }`}
          >
            {estado.canal247.encendido247 ? '24/7 EN VIVO' : 'Canal en Pausa'}
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="relative h-48 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            {!estado.canal247.encendido247 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Señal del Canal 24/7 pausada desde el panel.
              </div>
            ) : programaActivo?.tipo === 'video' &&
              programaActivo.urlOrSrc &&
              esVideoDirecto(programaActivo.urlOrSrc) ? (
              <video
                src={programaActivo.urlOrSrc}
                autoPlay
                loop={estado.canal247.reproduccionAutomatica}
                muted
                playsInline
                controls
                className="h-full w-full object-cover"
              />
            ) : programaActivo?.tipo === 'url' && programaActivo.urlOrSrc ? (
              <iframe
                src={resolverEmbedUrl(programaActivo.urlOrSrc)}
                title={programaActivo.titulo}
                allow="autoplay; encrypted-media; fullscreen"
                className="h-full w-full border-0"
              />
            ) : (
              <div className="flex h-full flex-col justify-between bg-gradient-to-br from-cyan-950/70 via-slate-950 to-amber-950/50 p-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-bold text-cyan-300">
                    ANIMACIÓN · {programaActivo?.animacion ?? 'escaleras_pulso'}
                  </span>
                  <span className="text-slate-400">{programaActivo?.horario247}</span>
                </div>
                <div className="my-auto space-y-2">
                  <p className="text-sm font-bold text-white">
                    {programaActivo?.titulo ?? 'Canal Ciudadela C13 · 24/7'}
                  </p>
                  <div className="grid grid-cols-6 gap-1.5 pt-1">
                    {[0, 1, 2, 3, 4, 5].map((bar) => (
                      <div
                        key={bar}
                        style={{
                          animation: `pulsoCanalC13 1.4s ease-in-out ${bar * 0.18}s infinite alternate`,
                        }}
                        className="h-6 rounded bg-gradient-to-t from-amber-500/80 to-cyan-400/80"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  {programaActivo?.urlOrSrc
                    ? `Fuente configurada: ${programaActivo.urlOrSrc}`
                    : 'Modo animación activo (agrega una URL de video o web para incrustar en vivo).'}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Grilla Programada 24/7
            </p>
            <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
              {estado.canal247.programacion.map((prog) => {
                const activa = programaActivo?.id === prog.id;
                return (
                  <div
                    key={prog.id}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                      activa
                        ? 'border-cyan-400/60 bg-cyan-950/40 text-white'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => actualizarCanal247({ programaActivoId: prog.id })}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-semibold">{prog.titulo}</p>
                      <p className="text-[10px] text-slate-400">
                        {prog.tipo.toUpperCase()} · {prog.horario247}
                      </p>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => actualizarCanal247({ programaActivoId: prog.id })}
                        className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-300"
                      >
                        {activa ? 'AL AIRE' : 'Emitir'}
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarProgramaCanal(prog.id)}
                        className="rounded bg-rose-950/70 px-2 py-0.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-900"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleCrearPrograma} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={tituloProg}
              onChange={(e) => setTituloProg(e.target.value)}
              placeholder="Título del programa / emisión"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
            <select
              value={tipoProg}
              onChange={(e) => setTipoProg(e.target.value as TipoMedioCanal)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="animacion">Animación 24/7</option>
              <option value="video">Video (MP4 / WebM)</option>
              <option value="url">URL / Stream / YouTube</option>
            </select>
            <input
              type="text"
              value={urlProg}
              onChange={(e) => setUrlProg(e.target.value)}
              placeholder="URL de video, YouTube o transmisión (opcional en animación)"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
            <div className="flex gap-2">
              <select
                value={animProg}
                onChange={(e) => setAnimProg(e.target.value as EstiloAnimacionCanal)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white"
              >
                <option value="escaleras_pulso">Escaleras Pulso</option>
                <option value="ruta_33_nodos">Ruta 33 Nodos</option>
                <option value="ondas_neon">Ondas Neón</option>
              </select>
              <input
                type="text"
                value={horarioProg}
                onChange={(e) => setHorarioProg(e.target.value)}
                placeholder="Horario"
                className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 sm:col-span-2"
            >
              + Agregar al Canal 24/7
            </button>
          </form>
        </div>
      </section>

      <style jsx>{`
        @keyframes marqueeLedC13 {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        @keyframes pulsoCanalC13 {
          0% {
            transform: scaleY(0.35);
            opacity: 0.55;
          }
          100% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
