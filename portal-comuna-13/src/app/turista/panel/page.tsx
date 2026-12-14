'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, User } from 'firebase/auth';
import '@/lib/firebase/config';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';
import {
  FUNCIONALIDADES_INICIALES,
  useGobernanzaCiudadela,
} from '@/data/gobernanzaCiudadela';

const STORAGE_FAVS = 'pc13_favoritos_nodos';

const RUTAS_VERIFICADAS = [
  { id: 'r1', nombre: 'Circuito Escaleras Eléctricas', paradas: 6, duracion: '45 min' },
  { id: 'r2', nombre: 'Mirador Mano Neón & Terrazas', paradas: 5, duracion: '1 h' },
  { id: 'r3', nombre: 'Ruta Café de Origen & Arte', paradas: 4, duracion: '1 h 15 min' },
  { id: 'r4', nombre: 'Graffitour La Independencia', paradas: 7, duracion: '2 h' },
];

export default function TuristaPanelPage() {
  const router = useRouter();
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user: any) => {
        if (!user) router.push('/acceso');
    });
    return () => unsubscribe();
  }, [router]);

  const [usuario, setUsuario] = useState<User | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [estado, setEstado] = useState<any>(null);
  const [favoritosIds, setFavoritosIds] = useState<number[]>([1, 8, 19]);
  const [codigoPase, setCodigoPase] = useState<string>('PC13-TUR-9013');

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/acceso');
        return;
      }
      // Opcional: validar rol aquí si es necesario
      setUsuario(user);
      setVerificandoSesion(false);
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAVS);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavoritosIds(parsed.filter((id): id is number => typeof id === 'number'));
        }
      }
      const idAleatorio = Math.floor(1000 + Math.random() * 9000);
      setCodigoPase(`PC13-TUR-${idAleatorio}`);
    } catch {
      // Ignorar errores de almacenamiento local en navegación restringida
    }
  }, []);

  const handleCerrarSesion = async () => {
    await signOut(getAuth());
    try {
      localStorage.removeItem('pc13_rol');
    } catch {
      // Ignorar errores de almacenamiento local
    }
    router.replace('/acceso');
  };

  const toggleFavorito = (id: number) => {
    setFavoritosIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_FAVS, JSON.stringify(next));
      } catch {
        // Ignorar errores de escritura
      }
      return next;
    });
  };

  if (verificandoSesion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
        Verificando sesión de turista...
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center text-slate-300">
        <p className="text-sm">Redirigiendo al acceso de Turista...</p>
        <Link
          href="/acceso?redirect=/turista/panel"
          className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
        >
          Ir a Iniciar Sesión
        </Link>
      </div>
    );
  }

  const funcionalidades = estado.funcionalidades ?? FUNCIONALIDADES_INICIALES;
  const paseActivo = funcionalidades.find((f: { id: string; activo: boolean }) => f.id === 'tur_pase_qr')?.activo ?? true;
  const rutasActivas =
    funcionalidades.find((f: { id: string; activo: boolean }) => f.id === 'tur_rutas_verificadas')?.activo ?? true;
  const favoritosActivos =
    funcionalidades.find((f: { id: string; activo: boolean }) => f.id === 'tur_nodos_favoritos')?.activo ?? true;

  const nodosFavoritos: NodoComuna13[] = DIRECTORIO_33.filter((n) =>
    favoritosIds.includes(n.id)
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Panel Turista · Portal Comuna 13</h1>
          <p className="text-xs text-slate-400">
            Sesión: <span className="font-semibold text-amber-300">{usuario.email}</span> · Rutas verificadas, favoritos y pase QR/NFC
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/"
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Ver Mapa 3D y 33 Nodos
          </Link>
          <button
            type="button"
            onClick={handleCerrarSesion}
            className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/50"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-emerald-400">Rutas Verificadas</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {rutasActivas ? `${RUTAS_VERIFICADAS.length} Rutas Activas` : 'En Mantenimiento'}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Recorridos oficiales por Escaleras Eléctricas, Mirador Mano Neón y Galerías La Independencia.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-cyan-400">Nodos Guardados</p>
          <p className="mt-2 text-2xl font-bold text-white">{nodosFavoritos.length}</p>
          <p className="mt-2 text-xs text-slate-400">
            Comercios, cafés, miradores y guías guardados para tu recorrido.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-wider text-amber-400">Pase QR / NFC Activo</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {paseActivo ? codigoPase : 'PAUSADO'}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {paseActivo
              ? 'Presenta este código en comercios aliados de Escaleras Eléctricas y La Independencia.'
              : 'Pase temporalmente pausado por administración.'}
          </p>
        </div>
      </section>

      {rutasActivas && (
        <section className="mx-auto max-w-6xl px-6 pb-8">
          <h2 className="mb-3 text-lg font-semibold">Rutas Verificadas Recomendadas</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RUTAS_VERIFICADAS.map((ruta) => (
              <div
                key={ruta.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs"
              >
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                  Verificada C13
                </span>
                <p className="mt-2 text-sm font-bold text-white">{ruta.nombre}</p>
                <p className="mt-1 text-slate-400">
                  {ruta.paradas} paradas · {ruta.duracion}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-6 pb-12">
        <h2 className="mb-4 text-lg font-semibold">Tus Nodos Favoritos</h2>
        {!favoritosActivos ? (
          <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
            La gestión de nodos favoritos está temporalmente desactivada por administración.
          </p>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {nodosFavoritos.map((nodo) => (
                <article
                  key={nodo.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                        {nodo.categoria}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorito(nodo.id)}
                        className="text-xs text-rose-400 hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                    <h3 className="mt-2 font-semibold text-white">{nodo.nombre}</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {nodo.direccion} · {nodo.barrio}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">Horario: {nodo.horario}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-2 text-xs">
                    <a
                      href={nodo.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:underline"
                    >
                      Abrir en Maps
                    </a>
                    <Link href="/" className="text-amber-400 hover:underline">
                      Ubicar en 3D
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <h2 className="mb-4 mt-10 text-lg font-semibold">Agregar Más Nodos del Directorio</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DIRECTORIO_33.filter((n) => !favoritosIds.includes(n.id))
                .slice(0, 9)
                .map((nodo) => (
                  <div
                    key={nodo.id}
                    className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/40 px-4 py-3 text-xs"
                  >
                    <div className="pr-3">
                      <p className="font-medium text-white">{nodo.nombre}</p>
                      <p className="text-slate-400">{nodo.categoria}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorito(nodo.id)}
                      className="shrink-0 rounded-md border border-amber-500/40 px-2.5 py-1 font-medium text-amber-300 hover:bg-amber-500/10"
                    >
                      + Guardar
                    </button>
                  </div>
                ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
