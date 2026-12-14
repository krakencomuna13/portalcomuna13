'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import '@/lib/firebase/config';
import { useAuth } from '@/context/AuthContext';

const SUPERADMIN_EMAIL = 'portalcomuna13@gmail.com';

export default function GlobalSessionBar() {
  const { currentUser } = useAuth();
  const [firebaseEmail, setFirebaseEmail] = useState<string>('');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseEmail((fbUser?.email || '').trim().toLowerCase());
    });
    return () => unsub();
  }, []);

  const email =
    firebaseEmail ||
    String((currentUser as Record<string, unknown> | null)?.email ?? '')
      .trim()
      .toLowerCase();

  const rawRole = String(
    (currentUser as Record<string, unknown> | null)?.role ??
      (currentUser as Record<string, unknown> | null)?.rol ??
      ''
  ).toLowerCase();

  const estaLogueado = Boolean(currentUser || email);
  const esSuperadmin = email === SUPERADMIN_EMAIL || rawRole === 'superadmin';
  const esComercio = rawRole === 'comercio';

  const handleLogout = async () => {
    await signOut(getAuth());
    router.push('/');
  };

  return (
    <div className="sticky top-0 z-50 border-b border-slate-800/90 bg-slate-950/95 px-4 py-2 text-xs text-slate-200 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-bold tracking-tight text-amber-400 hover:text-amber-300"
          >
            C13 · Portal Vivo
          </Link>
          <span className="hidden text-slate-600 sm:inline">|</span>
          <span className="hidden text-[11px] text-emerald-400 sm:inline">
            ● Mapa 3D sincronizado en vivo
          </span>
        </div>

        {estaLogueado ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-300">
              {esSuperadmin
                ? 'Superadmin'
                : esComercio
                  ? 'Comercio Aliado'
                  : 'Turista'}
              {email ? (
                <>
                  {' '}
                  · <strong className="text-white">{email}</strong>
                </>
              ) : null}
            </span>

            {pathname !== '/' && (
              <Link
                href="/"
                className="rounded-md border border-slate-700 px-2.5 py-1 text-[11px] hover:bg-slate-800"
              >
                Mapa 3D
              </Link>
            )}

            {!esSuperadmin && !esComercio && pathname !== '/turista/panel' && (
              <Link
                href="/turista/panel"
                className="rounded-md bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/30"
              >
                Mi Panel Turista
              </Link>
            )}

            {(esComercio || esSuperadmin) && (
              <>
                <Link
                  href="/aliados/dashboard"
                  className="rounded-md bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/30"
                >
                  Panel Comercio
                </Link>
                <Link
                  href="/perfil/servicios"
                  className="rounded-md border border-slate-700 px-2.5 py-1 text-[11px] hover:bg-slate-800"
                >
                  Mi Local y Servicios
                </Link>
              </>
            )}

            {esSuperadmin && (
              <Link
                href="/admin/parcelas"
                className="rounded-md bg-purple-500/20 px-2.5 py-1 text-[11px] font-semibold text-purple-300 hover:bg-purple-500/30"
              >
                Estudio 3D
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-rose-500/40 bg-rose-950/40 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/50"
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-slate-400 md:inline">
              Navegando como visitante
            </span>
            <Link
              href="/acceso"
              className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
            >
              Iniciar Sesión / Registrarme
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
