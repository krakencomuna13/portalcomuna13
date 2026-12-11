'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';

export type Ambiente = 'dia' | 'atardecer' | 'noche';
type ModoPines = 'clave' | 'todos' | 'ocultos';

interface ConfigAmbiente {
  label: string;
  bg: string;
  fog: string;
  ambientInt: number;
  sunColor: string;
  sunInt: number;
  fillInt: number;
  neonInt: number;
  windowGlow: number;
}

const AMBIENTES: Record<Ambiente, ConfigAmbiente> = {
  dia: {
    label: 'Día',
    bg: '#162436',
    fog: '#162436',
    ambientInt: 1.15,
    sunColor: '#fff4d6',
    sunInt: 2.1,
    fillInt: 0.65,
    neonInt: 0.65,
    windowGlow: 0.15,
  },
  atardecer: {
    label: 'Atardecer',
    bg: '#26172d',
    fog: '#26172d',
    ambientInt: 0.85,
    sunColor: '#ff9d5c',
    sunInt: 2.35,
    fillInt: 0.5,
    neonInt: 1.35,
    windowGlow: 0.75,
  },
  noche: {
    label: 'Noche Neón',
    bg: '#080c16',
    fog: '#080c16',
    ambientInt: 0.55,
    sunColor: '#7aa2ff',
    sunInt: 1.05,
    fillInt: 0.35,
    neonInt: 2.4,
    windowGlow: 1.35,
  },
};

const FACHADAS = [
  '#c85a32',
  '#d99b26',
  '#2d7a9c',
  '#4a8f5c',
  '#b84a39',
  '#e07a38',
  '#3c6e91',
];

const TECHOS = ['#9e472a', '#7c3a23', '#475569', '#854d0e'];

const PINES_CLAVE_IDS = new Set([1, 8, 12, 14, 19, 20, 29, 31]);

interface CasaData {
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
  techo: string;
  windowColor: string;
}

interface TramoEscalera {
  pos: [number, number, number];
  rotY: number;
}

/**
 * Devuelve la elevación base de las terrazas escalonadas para que las casas
 * apoyen directamente sobre la ladera sin quedar flotando.
 */
function getAlturaTerraza(z: number, x: number): number {
  const sesgoX = (x + 3.5) * 0.04;
  if (z >= 1.3) return 0.96 + sesgoX;
  if (z >= 0.1) return 1.38 + sesgoX;
  if (z >= -1.0) return 1.84 + sesgoX;
  if (z >= -2.0) return 2.32 + sesgoX;
  return 2.82 + sesgoX;
}

function EscalerasElectricas({ neonInt }: { neonInt: number }) {
  const tramos = useMemo<TramoEscalera[]>(
    () => [
      { pos: [-1.45, 1.22, 1.85], rotY: 0.35 },
      { pos: [-0.85, 1.66, 0.72], rotY: 0.35 },
      { pos: [-0.25, 2.12, -0.4], rotY: 0.35 },
      { pos: [0.25, 2.58, -1.48], rotY: 0.25 },
    ],
    []
  );

  return (
    <group>
      {tramos.map((tramo, idx) => (
        <group key={idx} position={tramo.pos} rotation={[0, tramo.rotY, 0]}>
          {/* Descanso inferior */}
          <mesh position={[0, -0.18, 0.72]} castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.18, 0.48]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>

          {/* Cuerpo inclinado de la escalera */}
          <group rotation={[-0.36, 0, 0]}>
            {/* Rampa estructural */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.2, 1.48]} />
              <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
            </mesh>

            {/* Banda luminosa de peldaños */}
            <mesh position={[0, 0.11, 0]}>
              <boxGeometry args={[0.62, 0.03, 1.4]} />
              <meshStandardMaterial
                color="#fb923c"
                emissive="#f97316"
                emissiveIntensity={0.25 * neonInt}
                roughness={0.4}
              />
            </mesh>

            {/* Barandas laterales */}
            <mesh position={[-0.4, 0.28, 0]}>
              <boxGeometry args={[0.05, 0.38, 1.44]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0.4, 0.28, 0]}>
              <boxGeometry args={[0.05, 0.38, 1.44]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>

            {/* Cubierta curva naranja característica del sector La Independencia */}
            <mesh
              position={[0, 0.42, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.5, 0.5, 1.48, 18, 1, true, -Math.PI / 2, Math.PI]}
              />
              <meshStandardMaterial
                color="#f97316"
                roughness={0.42}
                metalness={0.1}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Arcos de refuerzo en extremos de la cubierta */}
            {[-0.7, 0, 0.7].map((offsetZ) => (
              <mesh
                key={offsetZ}
                position={[0, 0.42, offsetZ]}
                rotation={[0, 0, 0]}
              >
                <torusGeometry args={[0.5, 0.028, 8, 18, Math.PI]} />
                <meshStandardMaterial color="#ea580c" metalness={0.4} roughness={0.4} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}

function MiradorManoNeon({ neonInt }: { neonInt: number }) {
  const glowRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = (0.75 + 0.25 * Math.sin(t * 2.4)) * neonInt;
    if (!glowRef.current) return;
    glowRef.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = pulse;
      }
    });
  });

  // Dedos geométricos estilizados (escultura urbana completamente laica)
  const dedos: Array<{ pos: [number, number, number]; size: [number, number, number]; rotZ?: number }> = [
    { pos: [-0.26, 0.42, 0], size: [0.1, 0.34, 0.14], rotZ: 0.28 },
    { pos: [-0.14, 0.62, 0], size: [0.1, 0.42, 0.14] },
    { pos: [-0.01, 0.67, 0], size: [0.1, 0.48, 0.14] },
    { pos: [0.12, 0.63, 0], size: [0.1, 0.44, 0.14] },
    { pos: [0.24, 0.54, 0], size: [0.09, 0.34, 0.14], rotZ: -0.1 },
  ];

  return (
    <group position={[0, 2.86, -2.35]}>
      {/* Plataforma mirador apoyada sobre la terraza superior */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.2, 1.35]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      {/* Baranda frontal luminosa */}
      <mesh position={[0, 0.28, 0.62]}>
        <boxGeometry args={[2.0, 0.12, 0.05]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#06b6d4"
          emissiveIntensity={0.45 * neonInt}
          roughness={0.3}
        />
      </mesh>
      {/* Pedestal */}
      <mesh position={[0, 0.32, -0.05]} castShadow>
        <boxGeometry args={[0.72, 0.24, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>

      {/* Mano Neón */}
      <group ref={glowRef} position={[0, 0.46, -0.05]}>
        {/* Palma */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.42, 0.36, 0.16]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#22d3ee"
            emissiveIntensity={neonInt}
            roughness={0.25}
          />
        </mesh>
        {dedos.map((d, idx) => (
          <mesh
            key={idx}
            position={d.pos}
            rotation={[0, 0, d.rotZ ?? 0]}
            castShadow
          >
            <boxGeometry args={d.size} />
            <meshStandardMaterial
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={neonInt}
              roughness={0.22}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Metrocable({ windowGlow }: { windowGlow: number }) {
  const cabinaRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cabinaRef.current) {
      // Recorrido suave ida y vuelta exactamente sobre el eje local X del cable
      const progreso = Math.sin(t * 0.35) * 3.8;
      cabinaRef.current.position.x = progreso;
    }
  });

  return (
    <group position={[0, 3.85, -0.35]} rotation={[0, 0.36, 0.14]}>
      {/* Cable principal */}
      <mesh>
        <boxGeometry args={[9.2, 0.025, 0.025]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Torres de soporte en los extremos */}
      {[-4.3, 4.3].map((posX) => (
        <mesh key={posX} position={[posX, -1.3, 0]} castShadow>
          <boxGeometry args={[0.16, 2.6, 0.16]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* Cabina móvil sujeta al cable */}
      <group ref={cabinaRef} position={[0, 0, 0]}>
        {/* Brazo colgante */}
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[0.04, 0.36, 0.04]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Cuerpo cabina */}
        <mesh position={[0, -0.52, 0]} castShadow>
          <boxGeometry args={[0.56, 0.44, 0.44]} />
          <meshStandardMaterial color="#ef4444" roughness={0.38} />
        </mesh>
        {/* Ventana panorámica iluminada */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[0.58, 0.18, 0.34]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#fbbf24"
            emissiveIntensity={0.4 + windowGlow * 0.6}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

function LaderaYCasas({
  neonInt,
  windowGlow,
}: {
  neonInt: number;
  windowGlow: number;
}) {
  const casas = useMemo<CasaData[]>(() => {
    const items: CasaData[] = [];
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        const x = gx * 1.08;
        const z = gz * 1.05;
        // Mantener libre el corredor diagonal de las escaleras eléctricas y la base del mirador
        const corredorX = -0.35 - z * 0.55;
        if (Math.abs(x - corredorX) < 0.85) continue;
        if (Math.abs(x) < 1.25 && z < -1.6) continue;

        const baseH = getAlturaTerraza(z, x);
        const h = 0.55 + (Math.abs(gx * 7 + gz * 13) % 4) * 0.16;
        const colorIdx = Math.abs(gx * 5 + gz * 3);

        items.push({
          pos: [x, baseH + h / 2 - 0.03, z],
          size: [0.84, h, 0.84],
          color: FACHADAS[colorIdx % FACHADAS.length],
          techo: TECHOS[colorIdx % TECHOS.length],
          windowColor: colorIdx % 2 === 0 ? '#fde68a' : '#7dd3fc',
        });
      }
    }
    return items;
  }, []);

  return (
    <group>
      {/* Bloque isométrico de tierra estratificada en corte */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[8.6, 0.5, 7.6]} />
        <meshStandardMaterial color="#3d2417" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.65, -0.05]} receiveShadow>
        <boxGeometry args={[8.5, 0.35, 7.4]} />
        <meshStandardMaterial color="#5c3824" roughness={0.9} />
      </mesh>

      {/* Terrazas escalonadas verdes y urbanas */}
      <mesh position={[0, 0.88, 1.9]} receiveShadow>
        <boxGeometry args={[8.3, 0.18, 2.9]} />
        <meshStandardMaterial color="#3a5a40" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.18, 0.6]} receiveShadow>
        <boxGeometry args={[8.2, 0.44, 2.5]} />
        <meshStandardMaterial color="#416446" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.56, -0.5]} receiveShadow>
        <boxGeometry args={[8.1, 0.58, 2.3]} />
        <meshStandardMaterial color="#3d5e42" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.96, -1.55]} receiveShadow>
        <boxGeometry args={[8.0, 0.74, 2.1]} />
        <meshStandardMaterial color="#38563d" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.42, -2.55]} receiveShadow>
        <boxGeometry args={[7.9, 0.88, 1.8]} />
        <meshStandardMaterial color="#2f4a34" roughness={0.88} />
      </mesh>

      {/* Calle inferior frontal con demarcación */}
      <mesh position={[0, 0.99, 2.85]} receiveShadow>
        <boxGeometry args={[8.2, 0.06, 0.95]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => (
        <mesh key={x} position={[x, 1.025, 2.85]}>
          <boxGeometry args={[0.6, 0.015, 0.08]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}

      {/* Viviendas y comercios de ladera */}
      {casas.map((c, idx) => (
        <group key={idx} position={c.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={c.size} />
            <meshStandardMaterial color={c.color} roughness={0.78} />
          </mesh>
          {/* Techo */}
          <mesh position={[0, c.size[1] / 2 + 0.045, 0]} castShadow>
            <boxGeometry args={[c.size[0] + 0.07, 0.09, c.size[2] + 0.07]} />
            <meshStandardMaterial color={c.techo} roughness={0.82} />
          </mesh>
          {/* Ventanas iluminadas en fachada frontal */}
          <mesh position={[-0.18, 0.06, c.size[2] / 2 + 0.01]}>
            <boxGeometry args={[0.16, 0.16, 0.02]} />
            <meshStandardMaterial
              color={c.windowColor}
              emissive={c.windowColor}
              emissiveIntensity={windowGlow}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0.18, 0.06, c.size[2] / 2 + 0.01]}>
            <boxGeometry args={[0.16, 0.16, 0.02]} />
            <meshStandardMaterial
              color={c.windowColor}
              emissive={c.windowColor}
              emissiveIntensity={windowGlow}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      <EscalerasElectricas neonInt={neonInt} />
      <MiradorManoNeon neonInt={neonInt} />
      <Metrocable windowGlow={windowGlow} />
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
  const [modoPines, setModoPines] = useState<ModoPines>('clave');
  const cfg = AMBIENTES[ambiente];

  const pinesVisibles = useMemo(() => {
    if (modoPines === 'ocultos') {
      return seleccionadoId
        ? DIRECTORIO_33.filter((n) => n.id === seleccionadoId)
        : [];
    }
    if (modoPines === 'todos') {
      return DIRECTORIO_33;
    }
    return DIRECTORIO_33.filter(
      (n) => PINES_CLAVE_IDS.has(n.id) || n.id === seleccionadoId
    );
  }, [modoPines, seleccionadoId]);

  const nodoActivo = useMemo(
    () => DIRECTORIO_33.find((n) => n.id === seleccionadoId) ?? null,
    [seleccionadoId]
  );

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-slate-950">
      {/* Controles flotantes de ambiente y pines */}
      <div className="pointer-events-auto absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-slate-950/85 p-2 backdrop-blur-md">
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

        <span className="mx-1 h-4 w-px bg-slate-700" aria-hidden="true" />

        <button
          type="button"
          onClick={() =>
            setModoPines((prev) =>
              prev === 'clave' ? 'todos' : prev === 'todos' ? 'ocultos' : 'clave'
            )
          }
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          {modoPines === 'clave'
            ? 'Pines clave (8)'
            : modoPines === 'todos'
              ? 'Todos los pines (33)'
              : 'Pines ocultos'}
        </button>
      </div>

      {/* Ficha flotante del nodo seleccionado sobre el diorama */}
      {nodoActivo && (
        <div className="pointer-events-auto absolute bottom-4 right-4 z-10 max-w-xs rounded-xl border border-amber-400/40 bg-slate-950/90 p-3 text-xs text-slate-200 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
              #{nodoActivo.id} · {nodoActivo.categoria}
            </span>
            <span className="text-[11px] text-slate-400">{nodoActivo.barrio}</span>
          </div>
          <p className="mt-1.5 text-sm font-bold text-white">{nodoActivo.nombre}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {nodoActivo.direccion} · {nodoActivo.horario}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <a
              href={nodoActivo.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
            >
              Ver en Maps
            </a>
            {nodoActivo.telefono && (
              <span className="text-[11px] text-emerald-300">
                Tel: {nodoActivo.telefono}
              </span>
            )}
          </div>
        </div>
      )}

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [8.2, 6.8, 8.2], fov: 35 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[cfg.bg]} />
        <fog attach="fog" args={[cfg.fog, 15, 30]} />
        <ambientLight intensity={cfg.ambientInt} />
        <directionalLight
          position={[8, 13, 6]}
          intensity={cfg.sunInt}
          color={cfg.sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight
          position={[-6, 5, -6]}
          intensity={cfg.fillInt}
          color="#93c5fd"
        />
        <pointLight
          position={[0, 3.9, -2.3]}
          intensity={cfg.neonInt}
          color="#22d3ee"
          distance={7}
        />

        <LaderaYCasas neonInt={cfg.neonInt} windowGlow={cfg.windowGlow} />

        {pinesVisibles.map((nodo) => {
          const activo = seleccionadoId === nodo.id;
          return (
            <group key={nodo.id} position={nodo.coords}>
              {/* Marcador físico en el 3D */}
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
                <meshStandardMaterial
                  color={activo ? '#fbbf24' : '#94a3b8'}
                  emissive={activo ? '#f59e0b' : '#000000'}
                  emissiveIntensity={activo ? 1.2 : 0}
                />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <sphereGeometry args={[activo ? 0.11 : 0.075, 12, 12]} />
                <meshStandardMaterial
                  color={activo ? '#fbbf24' : '#38bdf8'}
                  emissive={activo ? '#f59e0b' : '#0ea5e9'}
                  emissiveIntensity={activo ? 1.8 : 0.9}
                />
              </mesh>

              <Html position={[0, 0.6, 0]} center distanceFactor={11}>
                <button
                  type="button"
                  onClick={() => onSeleccionar?.(nodo)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-lg transition ${
                    activo
                      ? 'scale-110 border-amber-300 bg-amber-500 text-slate-950'
                      : 'border-white/25 bg-slate-950/90 text-white hover:border-amber-400'
                  }`}
                >
                  #{nodo.id} · {nodo.nombre}
                </button>
              </Html>
            </group>
          );
        })}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={5.5}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2.2}
          target={[0, 1.6, -0.2]}
        />
      </Canvas>
    </div>
  );
}

export default Diorama3D;
