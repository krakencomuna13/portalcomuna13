'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  PERSONAJES_CIUDADELA,
  PUNTOS_INSTITUCIONALES,
  TIENDA_ESCUDOS_OBJETOS,
  ItemTiendaCiudadela,
  PersonajeCiudadela,
} from '@/data/ciudadelaGamificada';

interface Props {
  nodoId: number;
  comercioNombre: string;
  onCerrar: () => void;
  onComprarItem: (titulo: string, montoCop: number) => void;
}

type ModoSala = 'solo' | 'pareja' | 'grupo';

const ANFITRION_RESPALDO: PersonajeCiudadela = {
  id: 'anfitrion-local',
  nombre: 'Anfitrion Local C13',
  titulo: 'Embajador de la Ciudadela Comuna 13',
  ubicacion: 'Comuna 13 · Medellin',
  coordenadas: { x: 0, z: 0 },
  descripcion: 'Atencion oficial al visitante en la Ciudadela Comuna 13.',
  interaccionVirtual: 'Catalogo digital, compra de escudos y soporte en sala.',
  interaccionPresencial: 'Atencion directa en el local.',
  facultadesIniciales: ['modificar_catalogo'],
};

export default function InteriorPropiedad3D({
  nodoId,
  comercioNombre,
  onCerrar,
  onComprarItem,
}: Props) {
  const [modoSala, setModoSala] = useState<ModoSala>('solo');
  const [codigoSala, setCodigoSala] = useState<string>('');
  const [avatarPos, setAvatarPos] = useState<{ x: number; y: number }>({ x: 50, y: 76 });
  const [objetoActivo, setObjetoActivo] = useState<string>('mostrador');
  const [copiado, setCopiado] = useState<boolean>(false);

  useEffect(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const salaUrl = params?.get('sala');
    const modoUrl = params?.get('modo') as ModoSala | null;
    if (salaUrl) {
      setCodigoSala(salaUrl);
      if (modoUrl && ['solo', 'pareja', 'grupo'].includes(modoUrl)) setModoSala(modoUrl);
    } else {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      setCodigoSala(`C13-${nodoId}-${rand}`);
    }
  }, [nodoId]);

  const esKraken = nodoId === 1 || comercioNombre.toLowerCase().includes('kraken');

  const anfitrion = useMemo<PersonajeCiudadela>(() => {
    const lista = Array.isArray(PERSONAJES_CIUDADELA) && PERSONAJES_CIUDADELA.length > 0
      ? PERSONAJES_CIUDADELA
      : [ANFITRION_RESPALDO];
    if (esKraken) return lista.find((p) => p.id === 'kraken-oficina') || lista[0] || ANFITRION_RESPALDO;
    if (comercioNombre.toLowerCase().includes('mario')) return lista.find((p) => p.id === 'cristopher') || lista[0] || ANFITRION_RESPALDO;
    if (comercioNombre.toLowerCase().includes('cafe') || comercioNombre.toLowerCase().includes('mopri')) {
      return lista.find((p) => p.id === 'alejo-mopri') || lista[0] || ANFITRION_RESPALDO;
    }
    return lista[Math.abs(nodoId) % lista.length] || ANFITRION_RESPALDO;
  }, [esKraken, comercioNombre, nodoId]);

  const mover = (dx: number, dy: number) => {
    setAvatarPos((prev) => ({
      x: Math.max(12, Math.min(88, prev.x + dx)),
      y: Math.max(20, Math.min(86, prev.y + dy)),
    }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') mover(0, -6);
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') mover(0, 6);
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') mover(-6, 0);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') mover(6, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const copiarEnlaceSala = () => {
    const url = `${window.location.origin}/?nodo=${nodoId}&sala=${codigoSala}&modo=${modoSala}`;
    navigator.clipboard?.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  const companeros = useMemo(() => {
    if (modoSala === 'solo') return [];
    if (modoSala === 'pareja') return [{ nombre: 'Pareja Invitada', x: Math.min(85, avatarPos.x + 8), y: avatarPos.y }];
    return [
      { nombre: 'Jugador 2', x: Math.min(85, avatarPos.x + 8), y: avatarPos.y },
      { nombre: 'Jugador 3', x: Math.max(15, avatarPos.x - 8), y: avatarPos.y },
      { nombre: 'Guia VIP', x: 50, y: 34 },
    ];
  }, [modoSala, avatarPos]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-md">
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-500/40 bg-slate-900 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-4 py-3">
          <div>
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
              {esKraken ? 'Sede Central · Oficina Kraken Digital Labs' : `Interior Navegable · Nodo #${nodoId}`}
            </span>
            <h3 className="text-base font-black text-white">{comercioNombre}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['solo', 'pareja', 'grupo'] as ModoSala[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModoSala(m)}
                className={`rounded-lg border px-2.5 py-1 font-bold capitalize transition ${
                  modoSala === m
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
                }`}
              >
                {m === 'solo' ? 'Solo' : m === 'pareja' ? 'En Pareja' : 'En Grupo'}
              </button>
            ))}
            {modoSala !== 'solo' && (
              <button
                type="button"
                onClick={copiarEnlaceSala}
                className="rounded-lg border border-sky-500/50 bg-sky-500/20 px-2.5 py-1 font-semibold text-sky-300"
              >
                {copiado ? `Sala ${codigoSala} copiada` : `Invitar (${codigoSala})`}
              </button>
            )}
            <button
              type="button"
              onClick={onCerrar}
              className="ml-1 rounded-lg border border-rose-500/40 bg-rose-500/20 px-3 py-1 font-bold text-rose-200 hover:bg-rose-500/30"
            >
              Salir al Exterior
            </button>
          </div>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                setAvatarPos({ x: Math.max(12, Math.min(88, x)), y: Math.max(20, Math.min(86, y)) });
              }}
              className="relative h-80 w-full cursor-crosshair overflow-hidden rounded-2xl border border-slate-700 bg-[radial-gradient(circle_at_top,#1e293b,#020617)] shadow-inner sm:h-96"
            >
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#33415522_1px,transparent_1px),linear-gradient(to_bottom,#33415522_1px,transparent_1px)] bg-[size:28px_28px]" />

              <div className="absolute left-3 top-3 rounded-lg border border-amber-400/40 bg-slate-950/90 px-3 py-1 text-[11px] font-bold text-amber-300">
                {esKraken
                  ? 'KRAKEN DIGITAL LABS · PUNTO DE VENTA SERVICIOS DE LA CIUDAD'
                  : `INTERIOR DOTADO · ${comercioNombre.toUpperCase()}`}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setObjetoActivo('mostrador');
                  setAvatarPos({ x: 26, y: 42 });
                }}
                style={{ left: '22%', top: '30%' }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border px-3 py-2 text-left text-[11px] font-bold shadow-lg transition ${
                  objetoActivo === 'mostrador'
                    ? 'border-emerald-400 bg-emerald-500/30 text-white scale-105'
                    : 'border-slate-600 bg-slate-900/90 text-slate-200'
                }`}
              >
                Caja POS & Servicios
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setObjetoActivo('vitrina');
                  setAvatarPos({ x: 74, y: 42 });
                }}
                style={{ left: '76%', top: '30%' }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border px-3 py-2 text-left text-[11px] font-bold shadow-lg transition ${
                  objetoActivo === 'vitrina'
                    ? 'border-amber-400 bg-amber-500/30 text-white scale-105'
                    : 'border-slate-600 bg-slate-900/90 text-slate-200'
                }`}
              >
                Vitrina Escudos & Emblemas
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setObjetoActivo('anfitrion');
                  setAvatarPos({ x: 50, y: 36 });
                }}
                style={{ left: '50%', top: '24%' }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border px-3 py-2 text-center text-[11px] font-bold shadow-lg transition ${
                  objetoActivo === 'anfitrion'
                    ? 'border-sky-400 bg-sky-500/30 text-white scale-105'
                    : 'border-slate-600 bg-slate-900/90 text-slate-200'
                }`}
              >
                {anfitrion.nombre}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setObjetoActivo('hub');
                  setAvatarPos({ x: 50, y: 66 });
                }}
                style={{ left: '50%', top: '58%' }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border px-3 py-2 text-center text-[11px] font-bold shadow-lg transition ${
                  objetoActivo === 'hub'
                    ? 'border-purple-400 bg-purple-500/30 text-white scale-105'
                    : 'border-slate-600 bg-slate-900/90 text-slate-200'
                }`}
              >
                {esKraken ? 'Hub EPM · Wompi · Bancolombia · Visa' : 'Mesa de Juegos & Servicios'}
              </button>

              <div
                style={{ left: `${avatarPos.x}%`, top: `${avatarPos.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150"
              >
                <div className="flex flex-col items-center">
                  <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-black text-slate-950">
                    TU AVATAR
                  </span>
                  <div className="mt-0.5 h-5 w-5 rounded-full border-2 border-white bg-emerald-400 shadow-lg" />
                </div>
              </div>

              {companeros.map((c, idx) => (
                <div
                  key={idx}
                  style={{ left: `${c.x}%`, top: `${c.y}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
                >
                  <div className="flex flex-col items-center">
                    <span className="rounded bg-sky-500 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">
                      {c.nombre}
                    </span>
                    <div className="mt-0.5 h-4 w-4 rounded-full border border-white bg-sky-400" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-400">
              <span>Haz clic en el piso o usa WASD / Flechas para caminar e interactuar</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => mover(-7, 0)} className="rounded bg-slate-800 px-2 py-1 text-white">◀</button>
                <button type="button" onClick={() => mover(0, -7)} className="rounded bg-slate-800 px-2 py-1 text-white">▲</button>
                <button type="button" onClick={() => mover(0, 7)} className="rounded bg-slate-800 px-2 py-1 text-white">▼</button>
                <button type="button" onClick={() => mover(7, 0)} className="rounded bg-slate-800 px-2 py-1 text-white">▶</button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs lg:col-span-5">
            {objetoActivo === 'vitrina' && (
              <div>
                <h4 className="text-sm font-black text-amber-400">Vitrina de Escudos, Emblemas y Objetos</h4>
                <p className="mt-1 text-slate-400">Adquiere insignias 3D y objetos con Wompi (COP) o PayPal Global (USD):</p>
                <div className="mt-3 space-y-2">
                  {TIENDA_ESCUDOS_OBJETOS.map((item: ItemTiendaCiudadela) => (
                    <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-white">{item.nombre}</p>
                        <span className="font-black text-emerald-400">${item.precioCop.toLocaleString('es-CO')}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{item.beneficio}</p>
                      <button
                        type="button"
                        onClick={() => onComprarItem(item.nombre, item.precioCop)}
                        className="mt-2 w-full rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-black text-slate-950 hover:bg-amber-400"
                      >
                        Adquirir en Caja (Wompi / PayPal)
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {objetoActivo === 'anfitrion' && (
              <div>
                <h4 className="text-sm font-black text-sky-400">{anfitrion.nombre}</h4>
                <p className="font-semibold text-amber-300">{anfitrion.titulo}</p>
                <p className="mt-2 text-slate-300">{anfitrion.descripcion}</p>
                <div className="mt-3 space-y-2 rounded-xl border border-slate-800 bg-slate-900 p-3">
                  <p><strong className="text-emerald-300">Virtual:</strong> {anfitrion.interaccionVirtual}</p>
                  <p><strong className="text-sky-300">Presencial:</strong> {anfitrion.interaccionPresencial}</p>
                </div>
              </div>
            )}

            {objetoActivo === 'hub' && (
              <div>
                <h4 className="text-sm font-black text-purple-300">Puntos Institucionales y Abastecimiento</h4>
                <div className="mt-2 space-y-2">
                  {PUNTOS_INSTITUCIONALES.map((hub) => (
                    <div key={hub.id} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5">
                      <p className="font-bold text-white">{hub.nombre}</p>
                      <p className="text-[11px] text-slate-400">{hub.particularidadVirtual}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {objetoActivo === 'mostrador' && (
              <div>
                <h4 className="text-sm font-black text-emerald-400">
                  {esKraken ? 'Punto de Venta Servicios de la Ciudad (Kraken)' : `Mostrador Oficial · ${comercioNombre}`}
                </h4>
                <p className="mt-1 text-slate-300">
                  {esKraken
                    ? 'Contrata sitios web, pauta LED 24/7, tarjetas/llaveros NFC, tours y soluciones inteligentes.'
                    : 'Selecciona productos o experiencias del local y paga con split 90% comercio / 10% plataforma.'}
                </p>
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => onComprarItem(esKraken ? 'Kit Digital + Tarjeta NFC Kraken' : `Experiencia VIP ${comercioNombre}`, 50000)}
                    className="w-full rounded-xl bg-emerald-500 px-3 py-2 font-black text-slate-950 hover:bg-emerald-400"
                  >
                    Ordenar en Mostrador ($50.000 COP / USD)
                  </button>
                  <button
                    type="button"
                    onClick={() => setObjetoActivo('vitrina')}
                    className="w-full rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 font-bold text-amber-300"
                  >
                    Ver Escudos y Emblemas de la Ciudadela
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 border-t border-slate-800 pt-2 text-[11px] text-slate-400">
              Modo activo: <strong className="uppercase text-white">{modoSala}</strong> · Sala <strong className="text-amber-300">{codigoSala}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
