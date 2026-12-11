'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import '@/lib/firebase/config';
import { SUPERADMIN_EMAIL } from '@/components/auth/SuperadminGuard';

export default function AccesoPage() {
  const [tab, setTab] = useState<'turista' | 'comercio'>('turista');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      const email = (cred.user.email || '').trim().toLowerCase();
      if (email === SUPERADMIN_EMAIL) {
        router.push('/superadmin-c13');
        return;
      }
      router.push('/aliados/dashboard');
    } catch (error) {
      console.error('Login error', error);
      setErrorMsg('No se pudo completar el inicio de sesión con Google.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 pt-20 text-slate-100">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-6 flex border-b border-slate-800">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-semibold ${
              tab === 'turista'
                ? 'border-b-2 border-amber-500 text-amber-400'
                : 'text-slate-400'
            }`}
            onClick={() => setTab('turista')}
          >
            Turista
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-semibold ${
              tab === 'comercio'
                ? 'border-b-2 border-amber-500 text-amber-400'
                : 'text-slate-400'
            }`}
            onClick={() => setTab('comercio')}
          >
            Comercio (10% Comisión)
          </button>
        </div>

        {errorMsg && (
          <p className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/40 p-2.5 text-xs text-rose-300">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
        >
          Ingresar con Google
        </button>
      </div>
    </div>
  );
}
