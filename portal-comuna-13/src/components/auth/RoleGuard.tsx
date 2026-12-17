'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import '@/lib/firebase/config';
import { SUPERADMIN_EMAIL } from './SuperadminGuard';

export type RolPermitido = 'comercio' | 'turista';

export function RoleGuard({
  rolRequerido,
  children,
}: {
  rolRequerido: RolPermitido;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [estado, setEstado] = useState<'verificando' | 'autorizado' | 'denegado'>('verificando');

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setEstado('denegado');
        router.replace('/acceso');
        return;
      }

      const email = (user.email || '').trim().toLowerCase();
      if (email === SUPERADMIN_EMAIL.trim().toLowerCase()) {
        // Permite al superadmin inspeccionar cualquier panel sin ser bloqueado
        setEstado('autorizado');
        return;
      }

      const savedRole = (
        typeof window !== 'undefined'
          ? window.localStorage.getItem('portal_c13_rol') ||
            window.localStorage.getItem('pc13_rol') ||
            'turista'
          : 'turista'
      ).toLowerCase();

      if (rolRequerido === 'comercio' && savedRole === 'comercio') {
        setEstado('autorizado');
      } else if (rolRequerido === 'turista' && savedRole !== 'comercio') {
        setEstado('autorizado');
      } else {
        setEstado('denegado');
        router.replace(savedRole === 'comercio' ? '/aliados/dashboard' : '/turista/panel');
      }
    });

    return () => unsub();
  }, [rolRequerido, router]);

  if (estado !== 'autorizado') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
        {estado === 'verificando'
          ? `Verificando acceso de ${rolRequerido}...`
          : 'Redirigiendo a tu panel correspondiente...'}
      </div>
    );
  }

  return <>{children}</>;
}
