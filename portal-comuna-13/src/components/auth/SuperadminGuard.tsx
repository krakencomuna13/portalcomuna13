'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signOut, User } from 'firebase/auth';
import '@/lib/firebase/config';

export const SUPERADMIN_EMAIL = 'portalcomuna13@gmail.com';

export function SuperadminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [estado, setEstado] = useState<'verificando' | 'autorizado' | 'denegado'>('verificando');
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setUsuario(null);
        setEstado('denegado');
        router.replace('/acceso?redirect=/superadmin-c13');
        return;
      }

      const email = (user.email || '').trim().toLowerCase();
      if (email === SUPERADMIN_EMAIL) {
        setUsuario(user);
        setEstado('autorizado');
      } else {
        setUsuario(user);
        setEstado('denegado');
      }
    });

    return () => unsub();
  }, [router]);

  if (estado === 'verificando') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
        Verificando credenciales de Superadmin...
      </div>
    );
  }

  if (estado === 'denegado') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-slate-200">
        <div className="max-w-md rounded-2xl border border-rose-500/40 bg-slate-900/90 p-6 shadow-2xl">
          <span className="rounded bg-rose-500/20 px-2.5 py-1 text-xs font-bold uppercase text-rose-300">
            Acceso Restringido
          </span>
          <h1 className="mt-3 text-lg font-bold text-white">
            Panel Exclusivo de Gobernanza Ciudadela
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            {usuario?.email
              ? `La cuenta ${usuario.email} no tiene permisos de Superadmin.`
              : 'Debes iniciar sesión con la cuenta autorizada de administración.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {usuario && (
              <button
                type="button"
                onClick={async () => {
                  await signOut(getAuth());
                  router.replace('/acceso?redirect=/superadmin-c13');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cerrar sesión y cambiar cuenta
              </button>
            )}
            <button
              type="button"
              onClick={() => router.replace('/')}
              className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Volver al Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
