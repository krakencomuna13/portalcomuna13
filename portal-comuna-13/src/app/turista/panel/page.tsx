'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, User } from 'firebase/auth';
import '@/lib/firebase/config';
import { DIRECTORIO_33 } from '@/data/directorio33';
import ModuloResenasVisitantes from '@/components/resenas/ModuloResenasVisitantes';

export default function TuristaPanelPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [favoritos, setFavoritos] = useState<number[]>([1, 8, 19]);

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace('/acceso?redirect=/turista/panel');
        return;
      }
      setUser(currentUser);
      setCargando(false);
    });
    return () => unsub();
  }, [router]);

  const handleLogout = async () => {
    await signOut(getAuth());
    router.push('/');
  };

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
        Verificando sesión de visitante...
      </div>
    );
  }

  const nodosFavoritos = DIRECTORIO_33.filter((n) => favoritos.includes(n.id));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              PORTAL DEL VISITANTE · COMUNA 13
            </span>
            <h1 className="mt-1 text-xl font-bold text-white">
              Mi Pasaporte Digital y Experiencias
            </h1>
            <p className="text-xs text-slate-400">
              Conectado como: {user?.displayName || user?.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Explorar Mapa 3D
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <span className="text-xs font-bold uppercase text-emerald-400">Pase QR / NFC</span>
            <p className="mt-2 text-2xl font-extrabold text-white">Activo · C13</p>
            <p className="mt-1 text-xs text-slate-400">Válido en comercios aliados verificados</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <span className="text-xs font-bold uppercase text-amber-400">Rutas Verificadas</span>
            <p className="mt-2 text-2xl font-extrabold text-white">4 Circuitos</p>
            <p className="mt-1 text-xs text-slate-400">Escaleras Eléctricas, Murales y Miradores</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <span className="text-xs font-bold uppercase text-cyan-400">Nodos Guardados</span>
            <p className="mt-2 text-2xl font-extrabold text-white">{nodosFavoritos.length}</p>
            <p className="mt-1 text-xs text-slate-400">Contacto directo por WhatsApp disponible</p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-bold text-white">Comercios Favoritos y Contacto Directo</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {nodosFavoritos.map((nodo) => {
              const telLimpio = (nodo.telefono || '3000000000').replace(/\D/g, '');
              const msgWsp = encodeURIComponent(
                `¡Hola ${nodo.nombre}! Te contacto desde Portal Comuna 13 para conocer tus servicios.`
              );
              return (
                <div key={nodo.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400">{nodo.categoria}</span>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      Conectado
                    </span>
                  </div>
                  <p className="mt-1.5 font-bold text-white">{nodo.nombre}</p>
                  <p className="text-xs text-slate-400">{nodo.direccion}</p>
                  <div className="mt-3 flex gap-2">
                    <a
                      href={`https://wa.me/57${telLimpio}?text=${msgWsp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-center text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      WhatsApp Directo
                    </a>
                    <button
                      type="button"
                      onClick={() => setFavoritos((prev) => prev.filter((id) => id !== nodo.id))}
                      className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <ModuloResenasVisitantes nodoIdInicial={favoritos[0] || 1} tituloSeccion="Califica Comercios y Nodos Turísticos" />
      </main>
    </div>
  );
}
