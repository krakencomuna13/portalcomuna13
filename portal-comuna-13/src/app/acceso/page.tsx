'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import '@/lib/firebase/config';
import { SUPERADMIN_EMAIL } from '@/components/auth/SuperadminGuard';

type TabAcceso = 'turista' | 'comercio' | 'superadmin';

function getSafeRedirect(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  return raw;
}

function AccesoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeRedirect = getSafeRedirect(searchParams.get('redirect'));

  const [tab, setTab] = useState<TabAcceso>('turista');
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!safeRedirect) return;
    if (safeRedirect.startsWith('/superadmin-c13') || safeRedirect.startsWith('/admin')) {
      setTab('superadmin');
    } else if (safeRedirect.startsWith('/aliados') || safeRedirect.startsWith('/perfil')) {
      setTab('comercio');
    } else if (safeRedirect.startsWith('/turista')) {
      setTab('turista');
    }
  }, [safeRedirect]);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setCargando(true);
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const cred = await signInWithPopup(auth, provider);
      const email = (cred.user.email || '').trim().toLowerCase();

      if (email === SUPERADMIN_EMAIL) {
        localStorage.setItem('pc13_rol', 'superadmin');
        const destinoAdmin =
          tab === 'superadmin' && safeRedirect?.startsWith('/admin')
            ? safeRedirect
            : '/superadmin-c13';
        router.push(destinoAdmin);
        return;
      }

      if (tab === 'superadmin') {
        await signOut(auth);
        localStorage.removeItem('pc13_rol');
        setErrorMsg(
          `Acceso denegado: la cuenta ${email || 'seleccionada'} no tiene permisos. El panel Superadmin es exclusivo para ${SUPERADMIN_EMAIL}.`
        );
        return;
      }

      if (tab === 'turista') {
        localStorage.setItem('pc13_rol', 'turista');
        const destinoTurista = safeRedirect?.startsWith('/turista')
          ? safeRedirect
          : '/turista/panel';
        router.push(destinoTurista);
        return;
      }

      if (tab === 'comercio') {
        const emailClean = email.trim().toLowerCase();
        const db = getFirestore();
        const comercioRef = doc(db, 'comercios_c13', emailClean);
        const snap = await getDoc(comercioRef);

        if (!snap.exists()) {
          
          const enviarNotificacionesComercio = (nombreComercio: string, codigoRad: string, esNuevo: boolean) => {
            fetch("/api/notificaciones/resend", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                para: emailClean,
                asunto: "Tu comercio será evaluado en Portal Comuna 13",
                clienteNombre: nombreComercio,
                comercioNombre: nombreComercio,
                comercioEmail: emailClean,
                codigo: codigoRad,
                detalle: esNuevo
                  ? "Recibimos tu solicitud. Kraken Digital Labs evaluará tu perfil y te notificaremos la aprobación."
                  : "Tu solicitud sigue en evaluación. Hemos reenviado un aviso al equipo administrador.",
                tipo: "registro_comercio",
              }),
            }).catch(() => {});

            fetch("/api/notificaciones/resend", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                para: SUPERADMIN_EMAIL,
                asunto: "[ADMIN] Comercio pendiente de aprobación: " + nombreComercio,
                clienteNombre: "Administrador",
                comercioNombre: nombreComercio,
                comercioEmail: emailClean,
                codigo: codigoRad,
                detalle: esNuevo
                  ? "Nuevo registro de comercio solicitando acceso en /acceso."
                  : "El comercio intentó iniciar sesión mientras está pendiente de aprobación.",
                tipo: "alerta_admin_comercio",
              }),
            }).catch(() => {});
          };

          await setDoc(comercioRef, {
            email: emailClean,
            nombre: (cred.user.displayName || emailClean.split('@')[0] || 'Comercio Aliado').replace(/[<>]/g, ''),
            uid: cred.user.uid,
            estado: 'pendiente_aprobacion',
            nivel: 1,
            rango: 'Emprendedor',
            fechaSolicitud: serverTimestamp(),
          });
          enviarNotificacionesComercio((cred.user.displayName || emailClean.split("@")[0] || "Comercio Aliado").replace(/[<>]/g, ""), "RAD-" + Date.now().toString().slice(-5), true);
          await signOut(auth);
          localStorage.removeItem('pc13_rol');
          setErrorMsg(
            `Tu solicitud de comercio (${emailClean}) fue registrada en estado pendiente. Debes ser aprobado por ${SUPERADMIN_EMAIL} para iniciar sesión.`
          );
          return;
        }

        const estadoComercio = String(snap.data()?.estado || '');
        if (estadoComercio !== 'aprobado') {
          if (estadoComercio !== 'rechazado') {
            const nom = String(snap.data()?.nombre || cred.user.displayName || emailClean.split("@")[0]);
            fetch("/api/notificaciones/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ para: emailClean, asunto: "Tu comercio será evaluado en Portal Comuna 13", clienteNombre: nom, comercioNombre: nom, comercioEmail: emailClean, codigo: "PEND-" + Date.now().toString().slice(-4), detalle: "Tu solicitud sigue en evaluación por Kraken Digital Labs.", tipo: "registro_comercio" }) }).catch(() => {});
            fetch("/api/notificaciones/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ para: SUPERADMIN_EMAIL, asunto: "[ADMIN] Comercio pendiente intentando ingresar: " + nom, clienteNombre: "Administrador", comercioNombre: nom, comercioEmail: emailClean, codigo: "PEND-" + Date.now().toString().slice(-4), detalle: "El comercio intentó iniciar sesión y espera aprobación.", tipo: "alerta_admin_comercio" }) }).catch(() => {});
          }
          await signOut(auth);
          localStorage.removeItem('pc13_rol');
          setErrorMsg(
            estadoComercio === 'rechazado'
              ? `Acceso denegado: la solicitud del comercio ${emailClean} fue rechazada por ${SUPERADMIN_EMAIL}.`
              : `Tu comercio (${emailClean}) aún está pendiente de aprobación por ${SUPERADMIN_EMAIL}.`
          );
          return;
        }
      }

      localStorage.setItem('pc13_rol', 'comercio');
      const destinoComercio =
        safeRedirect &&
        (safeRedirect.startsWith('/aliados') || safeRedirect.startsWith('/perfil'))
          ? safeRedirect
          : '/aliados/dashboard';
      router.push(destinoComercio);
    } catch (error: any) {
      console.error('Login error', error);
      if (error.code === 'auth/api-key-not-valid') {
        setErrorMsg('Error de configuración: la clave de API de Firebase no es válida.');
      } else if (error.code === 'auth/unauthorized-domain') {
        setErrorMsg('Error de configuración: este dominio no está autorizado para autenticación.');
      } else if (error.code === 'auth/popup-blocked') {
        setErrorMsg('El navegador bloqueó la ventana emergente de inicio de sesión. Por favor, habilite las ventanas emergentes e intente de nuevo.');
      } else {
        setErrorMsg('No se pudo completar el inicio de sesión con Google. Por favor, intente nuevamente.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 pt-16 text-slate-100">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Portal Comuna 13
          </span>
          <Link href="/" className="text-xs text-slate-400 hover:text-white">
            ← Volver al Mapa 3D
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-3 border-b border-slate-800">
          <button
            type="button"
            className={`py-2.5 text-xs font-semibold transition sm:text-sm ${
              tab === 'turista'
                ? 'border-b-2 border-amber-500 text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => {
              setTab('turista');
              setErrorMsg('');
            }}
          >
            Turista
          </button>
          <button
            type="button"
            className={`py-2.5 text-xs font-semibold transition sm:text-sm ${
              tab === 'comercio'
                ? 'border-b-2 border-amber-500 text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => {
              setTab('comercio');
              setErrorMsg('');
            }}
          >
            Comercio Aliado
          </button>
          <button
            type="button"
            className={`py-2.5 text-xs font-semibold transition sm:text-sm ${
              tab === 'superadmin'
                ? 'border-b-2 border-emerald-400 text-emerald-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => {
              setTab('superadmin');
              setErrorMsg('');
            }}
          >
            Superadmin
          </button>
        </div>

        {tab === 'turista' && (
          <p className="mb-5 text-xs leading-relaxed text-slate-300">
            Accede a tu pase QR/NFC de visitante, nodos favoritos del directorio y rutas verificadas en la Comuna 13.
          </p>
        )}

        {tab === 'comercio' && (
          <p className="mb-5 text-xs leading-relaxed text-slate-300">
            Gestiona tu vitrina local, inventario, perfil de aliado y liquidaciones de tu comercio en el sector Escaleras Eléctricas.
          </p>
        )}

        {tab === 'superadmin' && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200">
            <p className="font-semibold text-emerald-300">
              Administración y Guardián de la Ciudadela
            </p>
            <p className="mt-1 text-emerald-200/80">
              Gestión territorial, operación en vivo y acompañamiento integral para la comunidad y visitantes de la Comuna 13.
            </p>
          </div>
        )}

        {safeRedirect && (
          <p className="mb-4 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-[11px] text-slate-400">
            Destino solicitado: <span className="font-mono text-slate-200">{safeRedirect}</span>
          </p>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-300"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          disabled={cargando}
          onClick={handleGoogleLogin}
          className={`w-full rounded-xl py-3 text-sm font-bold transition disabled:opacity-60 ${
            tab === 'superadmin'
              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }`}
        >
          {cargando
            ? 'Autenticando con Google...'
            : tab === 'turista'
              ? 'Ingresar como Turista con Google'
              : tab === 'comercio'
                ? 'Ingresar como Comercio Aliado con Google'
                : 'Ingresar como Guardián de la Ciudadela'}
        </button>
      </div>
    </div>
  );
}

export default function AccesoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs uppercase tracking-widest text-slate-400">
          Cargando acceso...
        </div>
      }
    >
      <AccesoContent />
    </Suspense>
  );
}
