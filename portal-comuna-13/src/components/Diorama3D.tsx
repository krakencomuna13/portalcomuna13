'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';

type Ambiente = 'dia' | 'atardecer' | 'noche';

const AMBIENTES: Record<
  Ambiente,
  {
    label: string;
    bg: string;
    fog: string;
    ambientInt: number;
    sunColor: string;
    sunInt: number;
    neonInt: number;
  }
> = {
  dia: {
    label: 'Día',
    bg: '#162436',
    fog: '#162436',
    ambientInt: 1.1,
    sunColor: '#fff4d6',
    sunInt: 2.1,
    neonInt: 0.6,
  },
  atardecer: {
    label: 'Atardecer',
    bg: '#24182e',
    fog: '#24182e',
    ambientInt: 0.85,
    sunColor: '#ff9d5c',
    sunInt: 2.4,
    neonInt: 1.2,
  },
  noche: {
    label: 'Noche Neón',
    bg: '#080c16',
    fog: '#080c16',
    ambientInt: 0.55,
    sunColor: '#7aa2ff',
    sunInt: 1.1,
    neonInt: 2.3,
  },
};

const FACHADAS = ['#c85a32', '#d99b26', '#2d7a9c', '#4a8f5c', '#b84a39', '#e07a38', '#3c6e91'];

function LaderaYEscaleras({ neonInt }: { neonInt: number }) {
  const cableRef = useRef<THREE.Group>(null);
  const manoRef = useRef<THREE.Mesh>(null);

  const casas = useMemo(() => {
    const items: Array<{
      pos: [number, number, number];
      size: [number, number, number];
      color: string;
      techo: string;
    }> = [];
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        // Dejar libre el corredor central de las escaleras eléctricas
        if (Math.abs(gx - gz * 0.4) < 0.75) continue;
        const elevacion = 0.6 + (-gz * 0.42 + (gx + 3) * 0.14);
        const h = 0.65 + (((gx * 7 + gz * 13) & 3) * 0.18);
        items.push({
          pos: [gx * 1.15, elevacion + h / 2, gz * 1.15],
          size: [0.92, h, 0.92],
          color: FACHADAS[Math.abs(gx * 5 + gz * 3) % FACHADAS.length],
          techo: '#9e472a',
        });
      }
    }
    return items;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cableRef.current) {
      const progreso = ((t * 0.12) % 1) * 8 - 4;
      cableRef.current.position.set(progreso, 3.8 + progreso * 0.18, progreso * 0.45);
    }
    if (manoRef.current) {
      const mat = manoRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = (0.7 + 0.3 * Math.sin(t * 2.5)) * neonInt;
    }
  });

  return (
    <group>
      {/* Bloque isométrico de tierra en ladera */}
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.9, 7.6]} />
        <meshStandardMaterial color="#5a3825" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, -0.5]} rotation={[0.14, 0, 0]} receiveShadow>
        <boxGeometry args={[8.2, 0.35, 7.2]} />
        <meshStandardMaterial color="#3c5a3e" roughness={0.85} />
      </mesh>

      {/* Calle inferior frontal */}
      <mesh position={[0, 1.03, 3.1]} rotation={[0.14, 0, 0]} receiveShadow>
        <boxGeometry args={[8.0, 0.06, 0.9]} />
        <meshStandardMaterial color="#2a2f3a" roughness={0.8} />
      </mesh>

      {/* 4 tramos escalonados de Escaleras Eléctricas con cubierta naranja */}
      {[0, 1, 2, 3].map((tramo) => {
        const x = -1.6 + tramo * 0.95;
        const y = 1.25 + tramo * 0.52;
        const z = 2.0 - tramo * 1.05;
        return (
          <group key={tramo} position={[x, y, z]} rotation={[-0.42, 0.55, 0]}>
            {/* Rampa base */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.9, 0.18, 1.55]} />
              <meshStandardMaterial color="#374151" metalness={0.4} roughness={0.5} />
            </mesh>
            {/* Cubierta característica naranja */}
            <mesh position={[0, 0.62, 0]} castShadow>
              <boxGeometry args={[0.96, 0.1, 1.6]} />
              <meshStandardMaterial color="#f97316" roughness={0.45} />
            </mesh>
            {/* Soportes laterales */}
            <mesh position={[-0.42, 0.3, 0]}>
              <boxGeometry args={[0.06, 0.6, 1.4]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0.42, 0.3, 0]}>
              <boxGeometry args={[0.06, 0.6, 1.4]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        );
      })}

      {/* Viviendas y comercios escalonados */}
      {casas.map((c, idx) => (
        <group key={idx} position={c.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={c.size} />
            <meshStandardMaterial color={c.color} roughness={0.75} />
          </mesh>
          <mesh position={[0, c.size[1] / 2 + 0.05, 0]} castShadow>
            <boxGeometry args={[c.size[0] + 0.06, 0.1, c.size[2] + 0.06]} />
            <meshStandardMaterial color={c.techo} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Mirador superior urbano: Mano Neón (sin figuras religiosas) */}
      <group position={[0, 3.15, -2.3]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.22, 1.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        <mesh ref={manoRef} position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[0.75, 0.85, 0.28]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#22d3ee"
            emissiveIntensity={1.2}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Línea de Metrocable y cabina en movimiento (Brand Motion) */}
      <mesh position={[0, 3.8, 0]} rotation={[0, 0.38, 0.18]}>
        <boxGeometry args={[10, 0.02, 0.02]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      <group ref={cableRef} position={[0, 3.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.55, 0.45, 0.45]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

export function Diorama3D({
  seleccionadoId,
  onSeleccionar,
}: {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
}) {
  const [ambiente, setAmbiente] = useState<Ambiente>('noche');
  const [mostrarPines, setMostrarPines] = useState(true);
  const cfg = AMBIENTES[ambiente];

  // Mostramos pines clave en el 3D para mantener la escena limpia y legible
  const pinesClave = useMemo(
    () => DIRECTORIO_33.filter((n) => [1, 8, 12, 14, 19, 20, 29, 31].includes(n.id)),
    []
  );

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      {/* Controles flotantes de ambiente y pines */}
      <div className="pointer-events-auto absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-slate-950/80 p-2 backdrop-blur-md">
        {(Object.keys(AMBIENTES) as Ambiente[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setAmbiente(key)}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              ambiente === key
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {AMBIENTES[key].label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setMostrarPines((v) => !v)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          {mostrarPines ? 'Ocultar pines' : 'Mostrar pines'}
        </button>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [7.5, 6.5, 7.5], fov: 36 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[cfg.bg]} />
        <fog attach="fog" args={[cfg.fog, 14, 28]} />
        <ambientLight intensity={cfg.ambientInt} />
        <directionalLight
          position={[8, 12, 6]}
          intensity={cfg.sunInt}
          color={cfg.sunColor}
          castShadow
        />
        <pointLight position={[0, 4.2, -2.3]} intensity={cfg.neonInt} color="#22d3ee" distance={6} />

        <LaderaYEscaleras neonInt={cfg.neonInt} />

        {mostrarPines &&
          pinesClave.map((nodo) => {
            const activo = seleccionadoId === nodo.id;
            return (
              <Html
                key={nodo.id}
                position={nodo.coords}
                center
                distanceFactor={12}
              >
                <button
                  type="button"
                  onClick={() => onSeleccionar?.(nodo)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-lg transition ${
                    activo
                      ? 'scale-110 border-amber-300 bg-amber-500 text-slate-950'
                      : 'border-white/20 bg-slate-950/90 text-white hover:border-amber-400'
                  }`}
                >
                  #{nodo.id} · {nodo.nombre}
                </button>
              </Html>
            );
          })}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={6}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2.25}
          target={[0, 1.5, 0]}
        />
      </Canvas>
    </div>
  );
}
export default Diorama3D;
