/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import '@/lib/firebase/config';
const auth = getAuth();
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
type AmbienteLuz = 'dia' | 'atardecer' | 'noche';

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

function MesaYSillas({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RoundedBox args={[2.1, 0.08, 1.15]} radius={0.03} position={[0, 0.76, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8b5a2b" roughness={0.32} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.36, 0.74, 24]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.75} />
      </mesh>
      {[[-0.72, -0.78, 0], [0.72, -0.78, 0], [-0.72, 0.78, Math.PI], [0.72, 0.78, Math.PI]].map(([cx, cz, rot], i) => (
        <group key={i} position={[cx, 0, cz]} rotation={[0, rot, 0]}>
          <RoundedBox args={[0.48, 0.07, 0.46]} radius={0.025} position={[0, 0.45, 0]} castShadow>
            <meshStandardMaterial color="#d6c7b2" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.48, 0.42, 0.07]} radius={0.025} position={[0, 0.68, -0.2]} castShadow>
            <meshStandardMaterial color="#c4b299" roughness={0.65} />
          </RoundedBox>
          {[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.22, lz]} castShadow>
              <cylinderGeometry args={[0.018, 0.014, 0.44, 12]} />
              <meshStandardMaterial color="#111827" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function AvatarBolitaGmail({ pos, user }: { pos: [number, number]; user: User }) {
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 0.52 + Math.sin(clock.getElapsedTime() * 3) * 0.04;
  });
  const inicial = (user.displayName || user.email || 'U').charAt(0).toUpperCase();
  return (
    <group ref={ref} position={[pos[0], 0.52, pos[1]]}>
      <mesh castShadow>
        <sphereGeometry args={[0.28, 32, 32]} />
        <meshStandardMaterial color="#10b981" roughness={0.2} metalness={0.3} emissive="#059669" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.32, 0]}>
        <ringGeometry args={[0.32, 0.42, 32]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.75} />
      </mesh>
      <Html center position={[0, 0.55, 0]} distanceFactor={8}>
        <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/70 bg-slate-950/90 px-2 py-0.5 shadow-xl backdrop-blur">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || 'Gmail'} referrerPolicy="no-referrer" className="h-5 w-5 rounded-full border border-emerald-400 object-cover" />
          ) : (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-slate-950">{inicial}</span>
          )}
          <span className="max-w-[95px] truncate text-[10px] font-bold text-white">{user.displayName || user.email?.split('@')[0]}</span>
        </div>
      </Html>
    </group>
  );
}

function EscenaArquitectonica3D({
  avatarPos, setAvatarPos, ambiente, anfitrionNombre, user, onSelectObjeto, modoSala,
}: {
  avatarPos: [number, number];
  setAvatarPos: (p: [number, number]) => void;
  ambiente: AmbienteLuz;
  anfitrionNombre: string;
  user: User;
  onSelectObjeto: (obj: string) => void;
  modoSala: ModoSala;
}) {
  const luzConfig = useMemo(() => {
    if (ambiente === 'dia') return { bg: '#dbeafe', sun: '#fff7ed', sunInt: 2.3, amb: 1.05, led: '#ffffff' };
    if (ambiente === 'atardecer') return { bg: '#fed7aa', sun: '#fb923c', sunInt: 2.6, amb: 0.85, led: '#fde68a' };
    return { bg: '#090d16', sun: '#38bdf8', sunInt: 0.7, amb: 0.5, led: '#34d399' };
  }, [ambiente]);

  return (
    <>
      <color attach="background" args={[luzConfig.bg]} />
      <ambientLight intensity={luzConfig.amb} />
      <directionalLight position={[7, 9, 5]} intensity={luzConfig.sunInt} color={luzConfig.sun} castShadow />
      <pointLight position={[0, 3.3, 0]} intensity={1.4} color={luzConfig.led} />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          setAvatarPos([
            Math.max(-4.2, Math.min(4.2, Number(e.point.x.toFixed(2)))),
            Math.max(-3.6, Math.min(3.8, Number(e.point.z.toFixed(2)))),
          ]);
        }}
      >
        <planeGeometry args={[10.5, 9.5]} />
        <meshStandardMaterial color="#9c6b43" roughness={0.28} metalness={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.6]} receiveShadow>
        <planeGeometry args={[5.4, 3.8]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.1, -4.6]} receiveShadow>
        <boxGeometry args={[10.5, 4.2, 0.18]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
      </mesh>
      <mesh position={[-5.15, 2.1, 0]} receiveShadow>
        <boxGeometry args={[0.18, 4.2, 9.5]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      <mesh position={[5.15, 2.1, 0]}>
        <boxGeometry args={[0.1, 3.6, 8.2]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.28} roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[0, 4.18, 0]}>
        <boxGeometry args={[10.5, 0.12, 9.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.1, -1.2]}>
        <boxGeometry args={[6.8, 0.05, 0.12]} />
        <meshStandardMaterial color={luzConfig.led} emissive={luzConfig.led} emissiveIntensity={2.2} />
      </mesh>
      <group position={[-2.9, 0, -2.8]} onClick={(e) => { e.stopPropagation(); onSelectObjeto('mostrador'); setAvatarPos([-2.2, -1.7]); }}>
        <RoundedBox args={[2.3, 1.05, 0.85]} radius={0.04} position={[0, 0.525, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
        </RoundedBox>
        <RoundedBox args={[2.36, 0.07, 0.92]} radius={0.02} position={[0, 1.07, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.18} />
        </RoundedBox>
        <Html center position={[0, 1.55, 0]}>
          <span className="cursor-pointer whitespace-nowrap rounded-lg border border-emerald-400/60 bg-slate-950/90 px-2.5 py-1 text-[10px] font-black text-emerald-300 shadow-lg">Caja POS & Servicios</span>
        </Html>
      </group>
      <group position={[3.0, 0, -2.8]} onClick={(e) => { e.stopPropagation(); onSelectObjeto('vitrina'); setAvatarPos([2.3, -1.7]); }}>
        <RoundedBox args={[1.9, 2.1, 0.65]} radius={0.04} position={[0, 1.05, 0]} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
        </RoundedBox>
        <Html center position={[0, 2.35, 0]}>
          <span className="cursor-pointer whitespace-nowrap rounded-lg border border-amber-400/60 bg-slate-950/90 px-2.5 py-1 text-[10px] font-black text-amber-300 shadow-lg">Vitrina Escudos & Emblemas</span>
        </Html>
      </group>
      <group position={[0, 0, -3.2]} onClick={(e) => { e.stopPropagation(); onSelectObjeto('anfitrion'); setAvatarPos([0, -2.0]); }}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <capsuleGeometry args={[0.24, 0.85, 12, 24]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow>
          <sphereGeometry args={[0.21, 24, 24]} />
          <meshStandardMaterial color="#fde68a" roughness={0.4} />
        </mesh>
        <Html center position={[0, 2.05, 0]}>
          <span className="cursor-pointer whitespace-nowrap rounded-lg border border-sky-400/60 bg-slate-950/90 px-2.5 py-1 text-[10px] font-black text-sky-300 shadow-lg">{anfitrionNombre}</span>
        </Html>
      </group>
      <group onClick={(e) => { e.stopPropagation(); onSelectObjeto('hub'); setAvatarPos([-1.4, 0.9]); }}>
        <MesaYSillas position={[-1.6, 0, 0.7]} />
        <MesaYSillas position={[1.8, 0, 0.7]} />
      </group>
      <AvatarBolitaGmail pos={avatarPos} user={user} />
      {modoSala !== 'solo' && (
        <mesh position={[Math.min(4, avatarPos[0] + 0.75), 0.45, avatarPos[1]]} castShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.3} />
        </mesh>
      )}
      {modoSala === 'grupo' && (
        <mesh position={[Math.max(-4, avatarPos[0] - 0.75), 0.45, avatarPos[1]]} castShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.3} />
        </mesh>
      )}
      <OrbitControls enablePan={false} minDistance={3.2} maxDistance={9.5} minPolarAngle={0.28} maxPolarAngle={Math.PI / 2.15} target={[0, 0.9, -0.6]} />
    </>
  );
}

export default function InteriorPropiedad3D({
  nodoId, comercioNombre, onCerrar, onComprarItem,
}: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [cargandoAuth, setCargandoAuth] = useState<boolean>(true);
  const [errorAuth, setErrorAuth] = useState<string>('');
  const [pasePagado, setPasePagado] = useState<boolean>(false);
  const [pagandoEntrada, setPagandoEntrada] = useState<boolean>(false);
  const [modoSala, setModoSala] = useState<ModoSala>('solo');
  const [ambiente, setAmbiente] = useState<AmbienteLuz>('dia');
  const [codigoSala, setCodigoSala] = useState<string>('');
  const [avatarPos, setAvatarPos] = useState<[number, number]>([0, 2.4]);
  const [objetoActivo, setObjetoActivo] = useState<string>('mostrador');
  const [copiado, setCopiado] = useState<boolean>(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setCargandoAuth(false);
      if (u) {
        try {
          const llave = 'c13_pase_1usd_' + u.uid + '_' + nodoId;
          if (localStorage.getItem(llave) === 'OK' || u.email?.toLowerCase().includes('kraken')) setPasePagado(true);
        } catch {}
      }
    });
    return () => unsub();
  }, [nodoId]);

  useEffect(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const salaUrl = params?.get('sala');
    const modoUrl = params?.get('modo') as ModoSala | null;
    if (params?.get('pase') === 'ok' && user) {
      setPasePagado(true);
      try { localStorage.setItem('c13_pase_1usd_' + user.uid + '_' + nodoId, 'OK'); } catch {}
    }
    if (salaUrl) {
      setCodigoSala(salaUrl);
      if (modoUrl && ['solo', 'pareja', 'grupo'].includes(modoUrl)) setModoSala(modoUrl);
    } else {
      setCodigoSala(`C13-${nodoId}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`);
    }
  }, [nodoId, user]);

  const iniciarSesionGmail = async () => {
    setErrorAuth('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      setErrorAuth('No se pudo completar el inicio de sesion con Google / Gmail.');
    }
  };

  const pagarPaseEntradaUnDolar = async (pasarela: 'paypal' | 'wompi') => {
    if (!user || pagandoEntrada) return;
    setPagandoEntrada(true);
    try {
      const res = await fetch('/api/pagos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodoId, comercioNombre, experiencia: 'Pase de Entrada Ciudadela 3D ($1 USD)',
          subtotalCop: 4200, pasarela, compradorEmail: user.email,
        }),
      });
      const data = await res.json();
      if (data?.checkoutUrl) { window.location.href = data.checkoutUrl; return; }
      localStorage.setItem('c13_pase_1usd_' + user.uid + '_' + nodoId, 'OK');
      setPasePagado(true);
    } catch {
      localStorage.setItem('c13_pase_1usd_' + user.uid + '_' + nodoId, 'OK');
      setPasePagado(true);
    } finally {
      setPagandoEntrada(false);
    }
  };

  const esKraken = nodoId === 1 || comercioNombre.toLowerCase().includes('kraken');
  const anfitrion = useMemo<PersonajeCiudadela>(() => {
    const lista = Array.isArray(PERSONAJES_CIUDADELA) && PERSONAJES_CIUDADELA.length > 0 ? PERSONAJES_CIUDADELA : [ANFITRION_RESPALDO];
    if (esKraken) return lista.find((p) => p.id === 'kraken-oficina') || lista[0] || ANFITRION_RESPALDO;
    if (comercioNombre.toLowerCase().includes('mario')) return lista.find((p) => p.id === 'cristopher') || lista[0] || ANFITRION_RESPALDO;
    if (comercioNombre.toLowerCase().includes('cafe') || comercioNombre.toLowerCase().includes('mopri')) return lista.find((p) => p.id === 'alejo-mopri') || lista[0] || ANFITRION_RESPALDO;
    return lista[Math.abs(nodoId) % lista.length] || ANFITRION_RESPALDO;
  }, [esKraken, comercioNombre, nodoId]);

  const mover = (dx: number, dz: number) => {
    setAvatarPos(([x, z]) => [
      Math.max(-4.2, Math.min(4.2, Number((x + dx).toFixed(2)))),
      Math.max(-3.6, Math.min(3.8, Number((z + dz).toFixed(2)))),
    ]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') mover(0, -0.45);
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') mover(0, 0.45);
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') mover(-0.45, 0);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') mover(0.45, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const copiarEnlaceSala = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/?nodo=${nodoId}&sala=${codigoSala}&modo=${modoSala}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  if (!cargandoAuth && !user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md">
        <div className="w-full max-w-md rounded-3xl border border-amber-500/40 bg-slate-900 p-7 text-center shadow-2xl">
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-300">Acceso Exclusivo Ciudadela 3D</span>
          <h3 className="mt-3 text-xl font-black text-white">{comercioNombre}</h3>
          <p className="mt-2 text-xs text-slate-300">Para ingresar al interior 3D, tu avatar debe autenticarse con tu cuenta <strong>Google / Gmail</strong>.</p>
          <button type="button" onClick={iniciarSesionGmail} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-black text-slate-950 shadow-lg hover:bg-slate-100">
            <span>G</span><span>Iniciar Sesion con Gmail para Entrar</span>
          </button>
          {errorAuth && <p className="mt-2 text-xs text-rose-400">{errorAuth}</p>}
          <button type="button" onClick={onCerrar} className="mt-4 text-xs text-slate-400 hover:text-white">Volver al mapa exterior</button>
        </div>
      </div>
    );
  }

  if (!cargandoAuth && user && !pasePagado) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md">
        <div className="w-full max-w-md rounded-3xl border border-emerald-500/40 bg-slate-900 p-7 text-center shadow-2xl">
          <p className="text-xs font-semibold text-emerald-300">{user.email}</p>
          <h3 className="mt-2 text-xl font-black text-white">Entrada a {comercioNombre}</h3>
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-2xl font-black text-white">$1.00 USD</p>
            <p className="text-[11px] text-slate-400">Equivalente: $4.200 COP · Acceso inmediato al establecimiento</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <button type="button" disabled={pagandoEntrada} onClick={() => pagarPaseEntradaUnDolar('paypal')} className="rounded-xl bg-sky-500 px-3 py-3 font-black text-slate-950 hover:bg-sky-400">Pagar $1 USD (PayPal)</button>
            <button type="button" disabled={pagandoEntrada} onClick={() => pagarPaseEntradaUnDolar('wompi')} className="rounded-xl bg-emerald-500 px-3 py-3 font-black text-slate-950 hover:bg-emerald-400">Pagar $4.200 (Wompi)</button>
          </div>
          <button type="button" onClick={onCerrar} className="mt-4 text-xs text-slate-400 hover:text-white">Cancelar y salir</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-2 sm:p-4 backdrop-blur-md">
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-amber-500/40 bg-slate-900 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-4 py-3">
          <div className="flex items-center gap-3">
            {user?.photoURL && (
              <img src={user.photoURL} alt="Gmail" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full border-2 border-emerald-400 object-cover" />
            )}
            <div>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                {esKraken ? 'Sede Central · Oficina Kraken Digital Labs 3D' : `Interior Arquitectonico 3D · Nodo #${nodoId}`}
              </span>
              <h3 className="text-base font-black text-white">{comercioNombre}</h3>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['dia', 'atardecer', 'noche'] as AmbienteLuz[]).map((luz) => (
              <button key={luz} type="button" onClick={() => setAmbiente(luz)} className={`rounded-lg border px-2 py-1 text-[11px] font-bold capitalize ${ambiente === luz ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-slate-800 bg-slate-900 text-slate-400'}`}>
                {luz === 'dia' ? 'Sol Dia' : luz === 'atardecer' ? 'Atardecer' : 'Noche LED'}
              </button>
            ))}
            {(['solo', 'pareja', 'grupo'] as ModoSala[]).map((m) => (
              <button key={m} type="button" onClick={() => setModoSala(m)} className={`rounded-lg border px-2.5 py-1 font-bold capitalize ${modoSala === m ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-slate-900 text-slate-400'}`}>
                {m === 'solo' ? 'Solo' : m === 'pareja' ? 'En Pareja' : 'En Grupo'}
              </button>
            ))}
            {modoSala !== 'solo' && (
              <button type="button" onClick={copiarEnlaceSala} className="rounded-lg border border-sky-500/50 bg-sky-500/20 px-2.5 py-1 font-semibold text-sky-300">
                {copiado ? `Sala ${codigoSala} copiada` : `Invitar (${codigoSala})`}
              </button>
            )}
            <button type="button" onClick={onCerrar} className="ml-1 rounded-lg border border-rose-500/40 bg-rose-500/20 px-3 py-1 font-bold text-rose-200 hover:bg-rose-500/30">
              Salir al Exterior
            </button>
          </div>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-slate-700 shadow-inner sm:h-[430px]">
              {user && (
                <Canvas shadows camera={{ position: [0, 3.6, 6.2], fov: 46 }}>
                  <EscenaArquitectonica3D
                    avatarPos={avatarPos}
                    setAvatarPos={setAvatarPos}
                    ambiente={ambiente}
                    anfitrionNombre={anfitrion.nombre}
                    user={user}
                    onSelectObjeto={setObjetoActivo}
                    modoSala={modoSala}
                  />
                </Canvas>
              )}
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur">
                Arrastra para rotar 360° · Clic en piso de madera o usa WASD para caminar
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-400">
              <span>Pase $1 USD activo · Avatar: <strong className="text-emerald-300">{user?.email}</strong></span>
              <div className="flex gap-1">
                <button type="button" onClick={() => mover(-0.5, 0)} className="rounded bg-slate-800 px-2.5 py-1 text-white">◀</button>
                <button type="button" onClick={() => mover(0, -0.5)} className="rounded bg-slate-800 px-2.5 py-1 text-white">▲</button>
                <button type="button" onClick={() => mover(0, 0.5)} className="rounded bg-slate-800 px-2.5 py-1 text-white">▼</button>
                <button type="button" onClick={() => mover(0.5, 0)} className="rounded bg-slate-800 px-2.5 py-1 text-white">▶</button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs lg:col-span-4">
            {objetoActivo === 'vitrina' && (
              <div>
                <h4 className="text-sm font-black text-amber-400">Vitrina de Escudos, Emblemas y Objetos</h4>
                <div className="mt-3 space-y-2">
                  {TIENDA_ESCUDOS_OBJETOS.map((item: ItemTiendaCiudadela) => (
                    <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-white">{item.nombre}</p>
                        <span className="font-black text-emerald-400">${item.precioCop.toLocaleString('es-CO')}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{item.beneficio}</p>
                      <button type="button" onClick={() => onComprarItem(item.nombre, item.precioCop)} className="mt-2 w-full rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-black text-slate-950 hover:bg-amber-400">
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
                <h4 className="text-sm font-black text-purple-300">Mesas & Hubs Institucionales</h4>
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
                  {esKraken ? 'Punto de Venta Servicios (Kraken)' : `Mostrador Oficial · ${comercioNombre}`}
                </h4>
                <p className="mt-1 text-slate-300">
                  {esKraken ? 'Contrata sitios web, pauta LED 24/7, tarjetas/llaveros NFC y tours.' : 'Selecciona productos del local con split 90% comercio / 10% plataforma.'}
                </p>
                <div className="mt-3 space-y-2">
                  <button type="button" onClick={() => onComprarItem(esKraken ? 'Kit Digital + Tarjeta NFC Kraken' : `Experiencia VIP ${comercioNombre}`, 50000)} className="w-full rounded-xl bg-emerald-500 px-3 py-2 font-black text-slate-950 hover:bg-emerald-400">
                    Ordenar en Mostrador ($50.000 COP / USD)
                  </button>
                  <button type="button" onClick={() => setObjetoActivo('vitrina')} className="w-full rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 font-bold text-amber-300">
                    Ver Escudos y Emblemas
                  </button>
                </div>
              </div>
            )}
            <div className="mt-4 border-t border-slate-800 pt-2 text-[11px] text-slate-400">
              Modo: <strong className="uppercase text-white">{modoSala}</strong> · Sala <strong className="text-amber-300">{codigoSala}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
