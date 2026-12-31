'use client';


import ModeloGlbSeguro from "./three/ModeloGlbSeguro";
import AtmosferaCiudadela from '@/components/three/AtmosferaCiudadela';
import { obtenerTiempoRealMedellin, obtenerFranjaMedellin } from '@/lib/climaMedellin';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import CieloClimaYVoladores3D from '@/components/three/CieloClimaYVoladores3D';
import React, { Suspense,  useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,

  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';
import { useComercioYPlanoStore } from '@/data/comercioPlanoStore';
import {
  UnidadMultimediaCiudadela,
  useMultimediaLedCiudadela,
} from '@/data/multimediaLedCiudadela';
import {
  ParcelaPropiedad,
  TipoTextura,
  useParcelas3D,
} from '@/data/parcelas3D';

export type Ambiente = 'madrugada' | 'dia' | 'atardecer' | 'noche';
type ModoPines = 'clave' | 'todos' | 'ocultos';

interface ConfigAmbiente {
  label: string;
  bg: string;
  fog: string;
  fogDensity: number;
  ambientInt: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  sunPos: [number, number, number];
  sunColor: string;
  sunInt: number;
  fillColor: string;
  fillInt: number;
  neonInt: number;
  windowGlow: number;
  envIntensity: number;
  shadowOpacity: number;
}

const AMBIENTES: Record<Ambiente, ConfigAmbiente> = {
  madrugada: {
    label: 'Madrugada',
    bg: '#020617',
    fog: '#0f172a',
    fogDensity: 0.045,
    ambientInt: 0.28,
    hemiSky: '#1e1b4b',
    hemiGround: '#090d1a',
    hemiInt: 0.45,
    sunColor: '#818cf8',
    sunInt: 0.55,
    sunPos: [-10, 14, -10],
    fillColor: '#38bdf8',
    fillInt: 0.4,
    neonInt: 1.5,
    windowGlow: 1.15,
    envIntensity: 0.25,
    shadowOpacity: 0.45,
  },
  dia: {
    label: 'Día',
    bg: '#d9e7f5',
    fog: '#d9e7f5',
    fogDensity: 0.014,
    ambientInt: 0.55,
    hemiSky: '#f8fafc',
    hemiGround: '#7c5338',
    hemiInt: 0.65,
    sunPos: [9, 14, 7],
    sunColor: '#fff5e0',
    sunInt: 2.35,
    fillColor: '#bae6fd',
    fillInt: 0.75,
    neonInt: 0.65,
    windowGlow: 0.15,
    envIntensity: 0.75,
    shadowOpacity: 0.42,
  },
  atardecer: {
    label: 'Atardecer',
    bg: '#2b182d',
    fog: '#3d1f2d',
    fogDensity: 0.026,
    ambientInt: 0.35,
    hemiSky: '#fdba74',
    hemiGround: '#3b1d2a',
    hemiInt: 0.5,
    sunPos: [-12, 4.8, 9],
    sunColor: '#ff9e5e',
    sunInt: 2.75,
    fillColor: '#c084fc',
    fillInt: 0.55,
    neonInt: 1.45,
    windowGlow: 0.85,
    envIntensity: 0.65,
    shadowOpacity: 0.48,
  },
  noche: {
    label: 'Noche Neón',
    bg: '#070b14',
    fog: '#070b14',
    fogDensity: 0.024,
    ambientInt: 0.22,
    hemiSky: '#1e3a8a',
    hemiGround: '#090d16',
    hemiInt: 0.35,
    sunPos: [7, 12, 6],
    sunColor: '#60a5fa',
    sunInt: 0.9,
    fillColor: '#38bdf8',
    fillInt: 0.4,
    neonInt: 2.6,
    windowGlow: 1.55,
    envIntensity: 0.45,
    shadowOpacity: 0.58,
  },
};

const PINES_CLAVE_IDS = new Set([1, 8, 12, 14, 19, 20, 29, 31]);

interface TramoEscalera {
  pos: [number, number, number];
  rotY: number;
}

/**
 * Devuelve la cota exacta superior de cada terraza escalonada de la ladera
 * para que las propiedades apoyen sin flotar sobre el terreno.
 */
export function getAlturaTerraza(z: number, _x = 0): number {
  if (z >= 1.3) return 0.97;
  if (z >= 0.1) return 1.4;
  if (z >= -1.0) return 1.85;
  if (z >= -2.0) return 2.33;
  return 2.86;
}

interface SetTexturasPBR {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoMap: THREE.CanvasTexture;
}

function hash2D(x: number, y: number, seed = 13): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function crearTexturaFachada(
  tipo: TipoTextura,
  colorBase: string,
  colorDetalle: string,
  textoMural: string
): SetTexturasPBR | null {
  if (typeof document === 'undefined' || tipo === 'lisa') return null;

  const size = 256;
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  const cAo = document.createElement('canvas');
  [cMap, cBump, cRough, cAo].forEach((c) => {
    c.width = size;
    c.height = size;
  });

  const ctx = cMap.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const ctxR = cRough.getContext('2d');
  const ctxA = cAo.getContext('2d');
  if (!ctx || !ctxB || !ctxR || !ctxA) return null;

  // Base
  ctx.fillStyle = colorBase;
  ctx.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#b8b8b8';
  ctxR.fillRect(0, 0, size, size);
  ctxA.fillStyle = '#ffffff';
  ctxA.fillRect(0, 0, size, size);

  // Ruido procedural orgánico ligero (estuco/grano)
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const r = hash2D(x, y, tipo.length * 17);
      const alpha = 0.03 + r * 0.06;
      ctx.fillStyle = r > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(15,23,42,${alpha})`;
      ctx.fillRect(x, y, 4, 4);

      const bv = Math.floor(110 + r * 40);
      ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxB.fillRect(x, y, 4, 4);

      const rv = Math.floor(155 + r * 65);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, 4, 4);
    }
  }

  if (tipo === 'ladrillo') {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 3;
    ctxB.strokeStyle = '#202020';
    ctxB.lineWidth = 4;
    ctxR.strokeStyle = '#f2f2f2'; // mortero más mate
    ctxR.lineWidth = 4;
    ctxA.strokeStyle = 'rgba(90, 90, 90, 0.55)';
    ctxA.lineWidth = 4;

    for (let y = 0; y < size; y += 24) {
      [ctx, ctxB, ctxR, ctxA].forEach((c) => {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(size, y);
        c.stroke();
      });
      const offset = (y / 24) % 2 === 0 ? 0 : 24;
      for (let x = offset; x < size; x += 48) {
        [ctx, ctxB, ctxR, ctxA].forEach((c) => {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 24);
          c.stroke();
        });
      }
    }
  } else if (tipo === 'madera') {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 4;
    ctxB.strokeStyle = '#383838';
    ctxB.lineWidth = 4;
    ctxR.strokeStyle = '#dcdcdc';
    ctxR.lineWidth = 4;
    for (let x = 0; x < size; x += 20) {
      [ctx, ctxB, ctxR].forEach((c) => {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, size);
        c.stroke();
      });
    }
  } else if (tipo === 'graffiti_mural') {
    const colores = ['#c2410c', '#0e7490', '#ca8a04', '#7c2d12', '#15803d', '#9a3412'];
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = colores[i % colores.length];
      ctx.beginPath();
      ctx.arc((i * 53) % size, (i * 79) % size, 18 + (i % 4) * 9, 0, Math.PI * 2);
      ctx.fill();
      // La pintura en spray tiene acabado ligeramente más satinado en roughnessMap
      ctxR.fillStyle = '#909090';
      ctxR.beginPath();
      ctxR.arc((i * 53) % size, (i * 79) % size, 18 + (i % 4) * 9, 0, Math.PI * 2);
      ctxR.fill();
    }
    if (textoMural) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(16, 178, 224, 46);
      ctx.fillStyle = colorDetalle || '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(textoMural.slice(0, 16), 128, 208);
    }
  }

  // Oclusión ambiental sutil en la base y bordes laterales
  const aoGrad = ctxA.createLinearGradient(0, 0, 0, size);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
  aoGrad.addColorStop(0.18, 'rgba(0,0,0,0)');
  aoGrad.addColorStop(0.8, 'rgba(0,0,0,0)');
  aoGrad.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctxA.fillStyle = aoGrad;
  ctxA.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  const aoMap = new THREE.CanvasTexture(cAo);
  [map, bumpMap, roughnessMap, aoMap].forEach((t) => {
    t.needsUpdate = true;
  });

  return { map, bumpMap, roughnessMap, aoMap };
}

function IluminacionYAtmosfera({
  ambiente,
  cfg,
  parcelasCount,
}: {
  ambiente: Ambiente;
  cfg: ConfigAmbiente;
  parcelasCount: number;
}) {
  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fogExp2 attach="fog" args={[cfg.fog, Math.min(0.055, cfg.fogDensity * 1.12)]} />
      {/* Luz de borde (Rim / Fresnel) trasera para recortar siluetas de la ladera */}
      <directionalLight position={[-10, 9, -12]} intensity={0.75} color="#38bdf8" />
      <hemisphereLight args={["#bae6fd", "#1e293b", 0.35]} />

      <Environment
        key={`env-${ambiente}`}
        resolution={256}
        frames={1}
        environmentIntensity={cfg.envIntensity}
      >
        <Lightformer
          form="rect"
          intensity={ambiente === 'dia' ? 2.4 : ambiente === 'atardecer' ? 1.8 : 0.9}
          color={ambiente === 'atardecer' ? '#fdba74' : ambiente === 'noche' ? '#38bdf8' : '#ffffff'}
          scale={[12, 8, 1]}
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={ambiente === 'atardecer' ? 2.6 : 1.3}
          color={ambiente === 'atardecer' ? '#fb923c' : '#fef3c7'}
          scale={[10, 4, 1]}
          position={[-9, 4, 6]}
          target={[0, 1.5, 0]}
        />
        <Lightformer
          form="ring"
          intensity={ambiente === 'noche' ? 1.8 : 1.0}
          color={ambiente === 'noche' ? '#22d3ee' : '#bae6fd'}
          scale={[8, 8, 1]}
          position={[8, 5, -7]}
          target={[0, 1.5, 0]}
        />
      </Environment>

      <ambientLight intensity={cfg.ambientInt} />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiInt]} />

      <directionalLight
        position={cfg.sunPos}
        intensity={cfg.sunInt}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-camera-near={1}
        shadow-camera-far={36}
      />

      <directionalLight
        position={[-6, 5, -6]}
        intensity={cfg.fillInt}
        color={cfg.fillColor}
      />

      <pointLight
        position={[0, 3.9, -2.3]}
        intensity={cfg.neonInt}
        color="#22d3ee"
        distance={8}
      />

      {ambiente === 'noche' && (
        <>
          <pointLight position={[-1.1, 2.2, 1.5]} intensity={1.4} color="#fb923c" distance={4.8} />
          <pointLight position={[0.1, 2.8, -0.5]} intensity={1.3} color="#fbbf24" distance={4.8} />
          <pointLight position={[1.9, 1.9, 1.8]} intensity={1.1} color="#f59e0b" distance={4.5} />
        </>
      )}

      <ContactShadows
        key={`cs-${ambiente}-${parcelasCount}`}
        position={[0, 0.995, 0.15]}
        opacity={cfg.shadowOpacity}
        scale={14}
        blur={2.1}
        far={4.5}
        resolution={512}
        frames={1}
      />
    </>
  );
}

function ZoomController({
  zoomFactor,
  baseDistance = 11.5,
}: {
  zoomFactor: number;
  baseDistance?: number;
}) {
  const { camera, controls } = useThree();
  const prevZoomRef = useRef(zoomFactor);

  useFrame(() => {
    if (Math.abs(prevZoomRef.current - zoomFactor) < 0.001) return;
    prevZoomRef.current = zoomFactor;

    const targetDist = Math.max(1.4, Math.min(26, baseDistance / Math.max(0.5, zoomFactor)));
    const ctrl = controls as unknown as { target?: THREE.Vector3; update?: () => void } | null;
    const target = ctrl?.target ?? new THREE.Vector3(0, 1.6, -0.2);

    const dir = new THREE.Vector3().subVectors(camera.position, target);
    if (dir.lengthSq() < 0.0001) return;
    dir.normalize().multiplyScalar(targetDist);
    camera.position.lerp(target.clone().add(dir), 0.35);
    ctrl?.update?.();
  });

  return null;
}


type ClimaTipo = "soleado" | "nublado" | "lluvia" | "nieve";

const CLIMAS_META: Record<ClimaTipo, { label: string }> = {
  soleado: { label: "Soleado" },
  nublado: { label: "Nublado" },
  lluvia: { label: "Lluvia" },
  nieve: { label: "Nieve" },
};

const PORTALES_ABIERTOS = [
  { nombre: "Portal Laureles", href: "https://portalcomuna13.krakendigitalabs.com/?portal=la-70" },
  { nombre: "Portal Poblado", href: "https://portalcomuna13.krakendigitalabs.com/?portal=el-poblado" },
  { nombre: "Portal Sabaneta", href: "https://portalcomuna13.krakendigitalabs.com/?portal=sabaneta" },
  { nombre: "Portal Envigado", href: "https://portalcomuna13.krakendigitalabs.com/?portal=envigado" },
  { nombre: "Tours Necoclí", href: "https://tours.portalnecocli.com" },
  { nombre: "Portal San Cristóbal", href: "https://sites.google.com/view/portalsancristobal/buscador" },
];

function ClimaYObjetosVoladores({
  clima,
  esNocheOFestivo,
}: {
  clima: ClimaTipo;
  esNocheOFestivo: boolean;
}) {
  const heliRef = useRef<THREE.Group>(null);
  const avesRef = useRef<THREE.Group>(null);
  const dronBienvenidaRef = useRef<THREE.Group>(null);
  const precipRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particulas = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        x: ((i * 37) % 100) / 10 - 5,
        y: ((i * 53) % 60) / 10 + 1.2,
        z: ((i * 71) % 100) / 10 - 5,
        speed: 0.8 + (i % 5) * 0.25,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (heliRef.current) {
      const ang = t * 0.22;
      heliRef.current.position.set(Math.cos(ang) * 4.4, 4.55 + Math.sin(t * 1.4) * 0.12, Math.sin(ang) * 3.4);
      heliRef.current.rotation.y = -ang;
    }

    if (avesRef.current) {
      const a = t * 0.32 + 1.2;
      avesRef.current.position.set(Math.cos(a) * 3.2, 3.65 + Math.sin(t * 2) * 0.14, Math.sin(a) * 2.8);
      avesRef.current.rotation.y = -a;
    }

    if (dronBienvenidaRef.current) {
      dronBienvenidaRef.current.position.set(
        Math.sin(t * 0.55) * 1.35,
        2.65 + Math.sin(t * 2.1) * 0.1,
        1.95 + Math.cos(t * 0.55) * 0.65
      );
      dronBienvenidaRef.current.rotation.y = Math.sin(t * 0.4) * 0.35;
    }

    if (precipRef.current && (clima === "lluvia" || clima === "nieve")) {
      const vel = clima === "lluvia" ? 5.2 : 1.1;
      particulas.forEach((pt, idx) => {
        const y = 6.2 - ((pt.y + t * vel * pt.speed) % 5.2);
        const drift = clima === "nieve" ? Math.sin(t * 1.6 + idx) * 0.25 : 0;
        dummy.position.set(pt.x + drift, y, pt.z);
        dummy.scale.set(
          clima === "lluvia" ? 0.015 : 0.045,
          clima === "lluvia" ? 0.22 : 0.045,
          clima === "lluvia" ? 0.015 : 0.045
        );
        dummy.updateMatrix();
        precipRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      precipRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Nubes bajas en climas nublado / lluvia / nieve */}
      {clima !== "soleado" &&
        [
          [-2.8, 4.3, -1.6, 1.3],
          [0.4, 4.5, -2.2, 1.5],
          [2.9, 4.2, -1.1, 1.2],
        ].map(([x, y, z, sc], i) => (
          <group key={i} position={[x, y, z]} scale={sc}>
            <mesh>
              <sphereGeometry args={[0.42, 12, 10]} />
              <meshStandardMaterial color={clima === "lluvia" ? "#64748b" : "#e2e8f0"} roughness={0.9} />
            </mesh>
            <mesh position={[0.36, -0.05, 0.08]}>
              <sphereGeometry args={[0.32, 12, 10]} />
              <meshStandardMaterial color={clima === "lluvia" ? "#64748b" : "#f1f5f9"} roughness={0.9} />
            </mesh>
            <mesh position={[-0.34, -0.06, -0.05]}>
              <sphereGeometry args={[0.3, 12, 10]} />
              <meshStandardMaterial color={clima === "lluvia" ? "#64748b" : "#f1f5f9"} roughness={0.9} />
            </mesh>
          </group>
        ))}

      {/* Lluvia o nieve 3D */}
      {(clima === "lluvia" || clima === "nieve") && (
        <instancedMesh ref={precipRef} args={[undefined, undefined, particulas.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={clima === "lluvia" ? "#7dd3fc" : "#ffffff"}
            emissive={clima === "lluvia" ? "#38bdf8" : "#e0f2fe"}
            emissiveIntensity={0.45}
            transparent
            opacity={clima === "lluvia" ? 0.7 : 0.9}
          />
        </instancedMesh>
      )}

      {/* Helicoptero / aeronave sobrevolando Comuna 13 */}
      <group ref={heliRef}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.16, 0.16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[-0.28, 0.03, 0]}>
          <boxGeometry args={[0.26, 0.05, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0.04, 0.11, 0]}>
          <boxGeometry args={[0.68, 0.015, 0.05]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
      </group>

      {/* Bandada de aves */}
      <group ref={avesRef}>
        {[
          [0, 0, 0],
          [-0.22, 0.06, 0.18],
          [-0.24, -0.04, -0.18],
          [-0.44, 0.04, 0.32],
        ].map(([bx, by, bz], idx) => (
          <mesh key={idx} position={[bx, by, bz]}>
            <coneGeometry args={[0.045, 0.14, 4]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))}
      </group>

      {/* Dron de bienvenida */}
      <group ref={dronBienvenidaRef}>
        <mesh>
          <boxGeometry args={[0.22, 0.06, 0.16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[0.46, 0.14, 0.02]} />
          <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Luces festivas sobre el corredor */}
      {esNocheOFestivo &&
        [-1.6, -0.8, 0, 0.8, 1.6].map((lx, idx) => (
          <mesh key={idx} position={[lx, 2.35 + (idx % 2) * 0.12, 0.9]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#fbbf24" : "#f472b6"}
              emissive={idx % 2 === 0 ? "#f59e0b" : "#ec4899"}
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}
    </group>
  );
}

function CabinaMetrocableGLB() {
  const { scene } = useGLTF('/models/metrocable-opt.glb');
  const cloned = useMemo(() => scene.clone(), [scene]);
  return (
    <primitive
      object={cloned}
      scale={0.46}
      position={[0, -0.43, 0]}
      rotation={[0, 0, 0]}
    />
  );
}
useGLTF.preload('/models/metrocable-opt.glb');

function EstacionSanJavierGLB({
  position = [-3.75, 0.975, 2.92],
  seleccionada = false,
  onSelect,
}: {
  position?: [number, number, number];
  seleccionada?: boolean;
  onSelect?: () => void;
}) {
  const { scene } = useGLTF('/models/estacion-san-javier-opt.glb');
  const cloned = useMemo(() => scene.clone(), [scene]);
  return (
    <group
      position={position}
      rotation={[0, 0.56, 0]}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      <primitive
        object={cloned}
        scale={0.44}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
      />
      <Html position={[0, 1.55, 0]} center distanceFactor={14}>
        <div
          className={`max-w-[125px] truncate whitespace-nowrap rounded border px-1.5 py-0.5 text-[9px] font-semibold backdrop-blur-sm shadow transition ${
            seleccionada
              ? 'bg-emerald-500/95 text-white border-emerald-200 scale-105'
              : 'bg-slate-900/85 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/90'
          }`}
        >
          EST-01 · San Javier
        </div>
      </Html>
    </group>
  );
}
useGLTF.preload('/models/estacion-san-javier-opt.glb');

function Metrocable({ windowGlow }: { windowGlow: number }) {
  const cabinaRef = useRef<THREE.Group>(null);

  // Trazo directo desde Estación San Javier (-3.75, 2.35, 2.92) hasta cima Las Independencias (2.85, 4.35, -2.25)
  const tramo = useMemo(() => {
    const start = new THREE.Vector3(-3.75, 2.35, 2.92);
    const end = new THREE.Vector3(2.85, 4.35, -2.25);
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const delta = new THREE.Vector3().subVectors(end, start);
    const horiz = Math.hypot(delta.x, delta.z);
    const length = delta.length();
    const rotY = Math.atan2(-delta.z, delta.x);
    const rotZ = Math.atan2(delta.y, horiz);
    return { start, end, mid, length, rotY, rotZ };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cabinaRef.current) {
      cabinaRef.current.position.x = Math.sin(t * 0.35) * (tramo.length * 0.42);
    }
  });

  const baseStart = getAlturaTerraza(tramo.start.z, tramo.start.x);
  const baseEnd = getAlturaTerraza(tramo.end.z, tramo.end.x);

  return (
    <group>
      <Suspense fallback={null}>
        <EstacionSanJavierGLB />
      </Suspense>

      {/* Pilonas verticales niveladas sobre sus terrazas */}
      <mesh
        position={[tramo.start.x, (baseStart + tramo.start.y) / 2, tramo.start.z]}
        castShadow
      >
        <boxGeometry args={[0.14, tramo.start.y - baseStart, 0.14]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh
        position={[tramo.end.x, (baseEnd + tramo.end.y) / 2, tramo.end.z]}
        castShadow
      >
        <boxGeometry args={[0.16, tramo.end.y - baseEnd, 0.16]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Cable alineado San Javier -> Las Independencias */}
      <group
        position={[tramo.mid.x, tramo.mid.y, tramo.mid.z]}
        rotation={[0, tramo.rotY, 0]}
      >
        <group rotation={[0, 0, tramo.rotZ]}>
          <mesh>
            <boxGeometry args={[tramo.length, 0.025, 0.025]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[tramo.length, 0.015, 0.015]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.25 + windowGlow * 0.35}
            />
          </mesh>

          <group ref={cabinaRef} position={[0, 0, 0]} rotation={[0, 0, -tramo.rotZ]}>
            <Suspense fallback={null}>
              <CabinaMetrocableGLB />
            </Suspense>
          </group>
        </group>
      </group>
    </group>
  );
}



function DronPublicitarioMesh({
  unidad,
  onSelectUnidad,
}: {
  unidad: UnidadMultimediaCiudadela;
  onSelectUnidad: (u: UnidadMultimediaCiudadela) => void;
}) {
  const dronGroupRef = useRef<THREE.Group>(null);
  const colorNeon = unidad.colorHex || '#e879f9';

  useFrame(({ clock }) => {
    if (!dronGroupRef.current) return;
    const t = clock.getElapsedTime();
    const baseX = unidad.posicion3D?.x ?? 0.8;
    const baseY = unidad.posicion3D?.y ?? 2.1;
    const baseZ = unidad.posicion3D?.z ?? 0.4;
    dronGroupRef.current.position.set(
      baseX + Math.sin(t * 0.65) * 0.45,
      baseY + Math.sin(t * 1.8) * 0.08,
      baseZ + Math.cos(t * 0.65) * 0.45
    );
    dronGroupRef.current.rotation.y = Math.sin(t * 0.45) * 0.35 + ((unidad.rotacion?.y || 0) * Math.PI) / 180;
  });

  return (
    <group
      ref={dronGroupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelectUnidad(unidad);
      }}
    >
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[0.26, 0.07, 0.18]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      {[
        [-0.18, 0.27, -0.14],
        [0.18, 0.27, -0.14],
        [-0.18, 0.27, 0.14],
        [0.18, 0.27, 0.14],
      ].map(([rx, ry, rz], idx) => (
        <mesh key={idx} position={[rx, ry, rz]}>
          <cylinderGeometry args={[0.07, 0.07, 0.015, 16]} />
          <meshStandardMaterial color={colorNeon} emissive={colorNeon} emissiveIntensity={1.6} />
        </mesh>
      ))}
      <mesh position={[-0.25, 0.12, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.22, 8]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[0.25, 0.12, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.22, 8]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[unidad.escala?.ancho || 1.15, unidad.escala?.alto || 0.36, 0.03]} />
        <meshStandardMaterial
          color="#020617"
          emissive={colorNeon}
          emissiveIntensity={0.85}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function PantallaLedTokioMesh({
  unidad,
  alturaTotal,
  anchoEdificio,
  profundidadEdificio,
  neonInt,
  onSelectUnidad,
}: {
  unidad: UnidadMultimediaCiudadela;
  alturaTotal: number;
  anchoEdificio: number;
  profundidadEdificio: number;
  neonInt: number;
  onSelectUnidad: (u: UnidadMultimediaCiudadela) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const texturaHD = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const esPantalla = unidad.tipo === 'pantalla_247';
    // Fondo oscuro con gradiente estilo Tokio
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    if (esPantalla) {
      grad.addColorStop(0, '#041226');
      grad.addColorStop(0.5, '#0b2545');
      grad.addColorStop(1, '#041226');
    } else {
      grad.addColorStop(0, '#12071d');
      grad.addColorStop(0.5, '#240b36');
      grad.addColorStop(1, '#12071d');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Rejilla de píxeles LED sutil
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < canvas.width; x += 12) {
      ctx.fillRect(x, 0, 2, canvas.height);
    }
    for (let y = 0; y < canvas.height; y += 12) {
      ctx.fillRect(0, y, canvas.width, 2);
    }

    // Marco neón exterior doble
    const colorPrincipal = esPantalla ? '#22d3ee' : '#fbbf24';
    const colorSecundario = esPantalla ? '#f43f5e' : '#38bdf8';
    ctx.strokeStyle = colorPrincipal;
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.strokeStyle = colorSecundario;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    // Badge superior (24/7 EN VIVO o LED NEON + Parcela)
    ctx.fillStyle = esPantalla ? '#06b6d4' : '#f59e0b';
    ctx.fillRect(42, 38, 290, 46);
    ctx.fillStyle = '#020617';
    ctx.font = '900 26px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      esPantalla ? `��� 24/7 LIVE · ${unidad.parcelaId}` : `⚡ LED NEÓN · ${unidad.parcelaId}`,
      56,
      62
    );

    // Nombre del comercio en la parte superior derecha
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText((unidad.comercioNombre || '').slice(0, 32), canvas.width - 44, 62);

    // Texto principal ultra nítido con resplandor neón
    const texto = (unidad.textoMarquesina || unidad.comercioNombre || 'COMUNA 13').toUpperCase();
    ctx.save();
    ctx.shadowColor = colorPrincipal;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    const fontSize = texto.length > 34 ? 46 : texto.length > 22 ? 56 : 68;
    ctx.font = `900 ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto.slice(0, 42), canvas.width / 2, 178);
    ctx.restore();

    // Pie de interacción
    ctx.fillStyle = colorPrincipal;
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▶ CLIC PARA VER EN PANTALLA COMPLETA HD', canvas.width / 2, 268);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [unidad.tipo, unidad.parcelaId, unidad.comercioNombre, unidad.textoMarquesina]);

  useEffect(() => {
    return () => {
      texturaHD?.dispose();
    };
  }, [texturaHD]);

  useFrame(({ clock }) => {
    if (!texturaHD) return;
    const t = clock.getElapsedTime();
    // Desplazamiento horizontal suave continuo tipo valla de Tokio
    texturaHD.offset.x = (t * 0.08) % 1;
  });

  if (texturaHD) {
    texturaHD.wrapS = THREE.RepeatWrapping;
    texturaHD.wrapT = THREE.ClampToEdgeWrapping;
  }

  // Coordenadas exactas pegadas al edificio según el anclaje elegido
  const halfW = anchoEdificio / 2;
  const halfH = alturaTotal / 2;
  const halfD = profundidadEdificio / 2;

  const offsetAnclaje: [number, number, number] =
    unidad.anclaje === 'azotea_techo'
      ? [0, halfH + unidad.escala.alto / 2 + 0.03, halfD * 0.65]
      : unidad.anclaje === 'lateral_izquierdo'
      ? [-halfW - 0.03, 0.02, 0]
      : unidad.anclaje === 'lateral_derecho'
      ? [halfW + 0.03, 0.02, 0]
      : unidad.anclaje === 'voladizo_calle'
      ? [halfW + unidad.escala.ancho * 0.36, 0.06, halfD + 0.02]
      : unidad.anclaje === 'totem_suelo'
      ? [halfW + 0.28, -halfH + unidad.escala.alto / 2 + 0.02, halfD + 0.16]
      : [0, 0.04, halfD + 0.03];

  const rotAnclajeY =
    unidad.anclaje === 'lateral_izquierdo'
      ? -Math.PI / 2
      : unidad.anclaje === 'lateral_derecho'
      ? Math.PI / 2
      : 0;

  const posFinal: [number, number, number] = [
    offsetAnclaje[0] + (unidad.posicion3D?.x || 0),
    offsetAnclaje[1] + (unidad.posicion3D?.y || 0),
    offsetAnclaje[2] + (unidad.posicion3D?.z || 0),
  ];

  const rotFinal: [number, number, number] = [
    ((unidad.rotacion?.x || 0) * Math.PI) / 180,
    rotAnclajeY + ((unidad.rotacion?.y || 0) * Math.PI) / 180,
    ((unidad.rotacion?.z || 0) * Math.PI) / 180,
  ];

  const colorMarco = unidad.tipo === 'pantalla_247' ? '#22d3ee' : '#f59e0b';

  return (
    <group
      position={posFinal}
      rotation={rotFinal}
      scale={hovered ? 1.06 : 1}
      onClick={(e) => {
        e.stopPropagation();
        onSelectUnidad(unidad);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
      }}
    >
      {/* Carcasa metálica negra de la pantalla/letrero */}
      <mesh castShadow>
        <boxGeometry args={[unidad.escala.ancho + 0.04, unidad.escala.alto + 0.04, 0.035]} />
        <meshStandardMaterial
          color="#050811"
          emissive={colorMarco}
          emissiveIntensity={hovered ? 1.1 * neonInt : 0.45 * neonInt}
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>

      {/* Cara frontal LED HD ultra nítida */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[unidad.escala.ancho, unidad.escala.alto]} />
        <meshStandardMaterial
          map={texturaHD || undefined}
          emissive="#ffffff"
          emissiveMap={texturaHD || undefined}
          emissiveIntensity={hovered ? 1.45 : Math.max(0.95, neonInt * 0.72)}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}


function EscalerasElectricasPro({
  neonInt: _neonInt,
  alturaTotal,
}: {
  neonInt: number;
  alturaTotal: number;
}) {
  const { scene } = useGLTF('/models/escaleras-pro-opt.glb');
  const bandaRef = useRef<THREE.Group>(null);

  const { cloned, offsetY, largo, ancho } = useMemo(() => {
    const c = scene.clone();
    const box = new THREE.Box3().setFromObject(c);
    const size = new THREE.Vector3();
    box.getSize(size);
    return {
      cloned: c,
      offsetY: Number.isFinite(box.min.y) ? -box.min.y : 0,
      largo: Math.max(size.z, 1.3),
      ancho: Math.max(size.x, 0.45),
    };
  }, [scene]);

  useFrame(({ clock }) => {
    if (!bandaRef.current) return;
    const t = clock.getElapsedTime();
    const velocidad = 0.55;
    bandaRef.current.children.forEach((peldano, i) => {
      const p = (t * velocidad + i / 10) % 1;
      peldano.position.z = (p - 0.5) * (largo * 0.85);
      peldano.position.y = p * (alturaTotal * 0.72) + 0.05;
    });
  });

  return (
    <group position={[0, -alturaTotal / 2 + offsetY, 0]} rotation={[0, 0, 0]}>
      <primitive object={cloned} castShadow receiveShadow />
      <group ref={bandaRef}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} castShadow>
            <boxGeometry args={[ancho * 0.58, 0.03, 0.08]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.45}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
useGLTF.preload('/models/escaleras-pro-opt.glb');

function getIconoComercio(texto: string): string {
  const t = (texto || "").toLowerCase();
  if (t.includes("hostal") || t.includes("hotel") || t.includes("b&c") || t.includes("hospedaje")) return "\u{1F3E8}";
  if (t.includes("comida") || t.includes("restaurante") || t.includes("crema") || t.includes("hamburg") || t.includes("arepa")) return "\u{1F354}";
  if (t.includes("cafe") || t.includes("caf\u00e9") || t.includes("coffe")) return "\u2615";
  if (t.includes("banco") || t.includes("cajero") || t.includes("atm")) return "\u{1F3E6}";
  if (t.includes("market") || t.includes("regalo") || t.includes("souvenir") || t.includes("tienda")) return "\u{1F6CD}\uFE0F";
  if (t.includes("licorera") || t.includes("bar")) return "\u{1F379}";
  if (t.includes("tour") || t.includes("graffiti") || t.includes("arte")) return "\u{1F3A8}";
  if (t.includes("escalera") || t.includes("m\u00f3dulo esc")) return "\u{1FA9C}";
  if (t.includes("estaci\u00f3n") || t.includes("metro")) return "\u{1F687}";
  return "\u{1F4CD}";
}

function ParcelaMesh({
  parcela,
  seleccionada,
  mostrarEtiqueta,
  neonInt,
  windowGlow,
  unidadesMultimedia = [],
  onSelectUnidad,
  onSelectParcela,
}: {
  parcela: ParcelaPropiedad;
  seleccionada: boolean;
  mostrarEtiqueta: boolean;
  neonInt: number;
  windowGlow: number;
  unidadesMultimedia?: UnidadMultimediaCiudadela[];
  onSelectUnidad: (u: UnidadMultimediaCiudadela) => void;
  onSelectParcela?: (p: ParcelaPropiedad) => void;
}) {
  const { diseno, x, z } = parcela;
  const nombreLow = (parcela.nombreLote || "").toLowerCase();
  const esArbolFrutal = nombreLow.includes("árbol") || nombreLow.includes("arbol") || nombreLow.includes("frutal");
  const esPlantaJardin = nombreLow.includes("planta") || nombreLow.includes("jardín") || nombreLow.includes("jardin");
  const esParqueLleras = nombreLow.includes("poblado") || nombreLow.includes("lleras");
  const esEstadio = nombreLow.includes("estadio") || nombreLow.includes("atanasio");
  const esLugarEmblematico = esParqueLleras || esEstadio;
  const esCarretera = nombreLow.includes("carretera") || nombreLow.includes("calle") || nombreLow.includes("via");
  const esMoto = nombreLow.includes("moto");
  const esCarro = nombreLow.includes("carro particular") || (nombreLow.includes("carro") && !nombreLow.includes("basura"));
  const esCarroBasura = nombreLow.includes("basura") || nombreLow.includes("emvarias");
  const esBusMetro = nombreLow.includes("bus") || nombreLow.includes("integrado");
  const esEscalera = nombreLow.includes("escalera") || nombreLow.includes("escala");
  const baseH = getAlturaTerraza(z, x);
  const alturaTotal = Math.max(0.35, diseno.altura * (0.7 + diseno.pisos * 0.3));

  const textura = useMemo(
    () =>
      crearTexturaFachada(
        diseno.textura,
        diseno.colorFachada,
        diseno.colorDetalles,
        diseno.textoMural
      ),
    [diseno.textura, diseno.colorFachada, diseno.colorDetalles, diseno.textoMural]
  );

  useEffect(() => {
    return () => {
      if (!textura) return;
      textura.map.dispose();
      textura.bumpMap.dispose();
      textura.roughnessMap.dispose();
      textura.aoMap.dispose();
    };
  }, [textura]);

  return (
    <group
      position={[x, baseH + alturaTotal / 2 - 0.03, z]}
      rotation={[0, (diseno.rotacionY * Math.PI) / 180, 0]}
      onClick={(e) => {
        if (onSelectParcela) {
          e.stopPropagation();
          onSelectParcela(parcela);
        }
      }}
    >
      {/* Límite visual del lote parcelado en el suelo */}
      <mesh position={[0, -alturaTotal / 2 + 0.04, 0]}>
        <boxGeometry args={[diseno.ancho + 0.14, 0.025, diseno.profundidad + 0.14]} />
        <meshStandardMaterial
          color={seleccionada ? '#f59e0b' : '#38bdf8'}
          emissive={seleccionada ? '#f59e0b' : '#0284c7'}
          emissiveIntensity={seleccionada ? 1.4 : mostrarEtiqueta ? 0.45 : 0.05}
          transparent
          opacity={seleccionada || mostrarEtiqueta ? 0.85 : 0.2}
        />
      </mesh>

      {esCarretera ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          {/* Asfalto plano */}
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[diseno.ancho, 0.06, diseno.profundidad]} />
            <meshStandardMaterial color="#1f2937" roughness={0.95} />
          </mesh>
          {/* Andenes laterales */}
          <mesh position={[-diseno.ancho * 0.44, 0.065, 0]} receiveShadow>
            <boxGeometry args={[diseno.ancho * 0.12, 0.03, diseno.profundidad]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.9} />
          </mesh>
          <mesh position={[diseno.ancho * 0.44, 0.065, 0]} receiveShadow>
            <boxGeometry args={[diseno.ancho * 0.12, 0.03, diseno.profundidad]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.9} />
          </mesh>
          {/* Lineas viales amarillas discontinuas */}
          {[-0.6, 0, 0.6].map((lz, i) => (
            <mesh key={i} position={[0, 0.063, lz]}>
              <boxGeometry args={[0.06, 0.01, 0.32]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
          ))}
        </group>
      ) : esMoto ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.16, 0.16, 0.56]} />
            <meshStandardMaterial color="#ef4444" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.28, -0.05]} castShadow>
            <boxGeometry args={[0.14, 0.08, 0.26]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.34, 0.2]}>
            <boxGeometry args={[0.32, 0.04, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
          {[-0.22, 0.22].map((wz, i) => (
            <mesh key={i} position={[0, 0.11, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.07, 12]} />
              <meshStandardMaterial color="#09090b" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 0.22, 0.29]}>
            <boxGeometry args={[0.1, 0.06, 0.03]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ) : esCarro ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.66, 0.22, 1.32]} />
            <meshStandardMaterial color="#3b82f6" roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.36, -0.06]} castShadow>
            <boxGeometry args={[0.58, 0.2, 0.72]} />
            <meshStandardMaterial color="#dbeafe" roughness={0.25} />
          </mesh>
          {[[-0.33, -0.38], [0.33, -0.38], [-0.33, 0.38], [0.33, 0.38]].map(([wx, wz], i) => (
            <mesh key={i} position={[wx, 0.12, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.09, 12]} />
              <meshStandardMaterial color="#09090b" roughness={0.9} />
            </mesh>
          ))}
          {[-0.2, 0.2].map((lx, i) => (
            <mesh key={i} position={[lx, 0.2, 0.67]}>
              <boxGeometry args={[0.12, 0.06, 0.03]} />
              <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.5} />
            </mesh>
          ))}
        </group>
      ) : esCarroBasura ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.34, 0.68]} castShadow>
            <boxGeometry args={[0.78, 0.48, 0.56]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.42, -0.26]} castShadow>
            <boxGeometry args={[0.72, 0.64, 1.32]} />
            <meshStandardMaterial color="#16a34a" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.44, 0.96]}>
            <boxGeometry args={[0.68, 0.2, 0.03]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.2} />
          </mesh>
          {[[-0.4, -0.68], [0.4, -0.68], [-0.4, 0.0], [0.4, 0.0], [-0.4, 0.68], [0.4, 0.68]].map(([wx, wz], i) => (
            <mesh key={i} position={[wx, 0.15, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 0.12, 12]} />
              <meshStandardMaterial color="#09090b" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ) : esBusMetro ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.86, 0.7, 2.3]} />
            <meshStandardMaterial color="#15803d" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.83, 0]} castShadow>
            <boxGeometry args={[0.86, 0.08, 2.3]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.54, 1.16]}>
            <boxGeometry args={[0.74, 0.34, 0.03]} />
            <meshStandardMaterial color="#bae6fd" roughness={0.2} />
          </mesh>
          {[-0.44, 0.44].map((sx, i) => (
            <mesh key={i} position={[sx, 0.54, 0]}>
              <boxGeometry args={[0.02, 0.26, 1.9]} />
              <meshStandardMaterial color="#0f172a" roughness={0.2} />
            </mesh>
          ))}
          {[[-0.42, -0.78], [0.42, -0.78], [-0.42, 0.78], [0.42, 0.78]].map(([wx, wz], i) => (
            <mesh key={i} position={[wx, 0.15, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 0.12, 12]} />
              <meshStandardMaterial color="#09090b" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ) : esEscalera ? (
        <Suspense fallback={null}><EscalerasElectricasPro neonInt={neonInt} alturaTotal={alturaTotal} /></Suspense>
      ) : esParqueLleras ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          {/* Plaza Parque Lleras */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[2.2, 0.08, 1.8]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          {/* Fuente central */}
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.36, 0.4, 0.12, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          {/* Terrazas / bares alrededor */}
          <mesh position={[-0.78, 0.34, -0.58]} castShadow>
            <boxGeometry args={[0.56, 0.56, 0.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          <mesh position={[0.78, 0.44, -0.58]} castShadow>
            <boxGeometry args={[0.56, 0.76, 0.5]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[0.78, 0.84, -0.58]}>
            <boxGeometry args={[0.58, 0.04, 0.52]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.2} />
          </mesh>
          {/* 4 árboles perimetrales */}
          {[[-0.8, 0.55], [0.8, 0.55], [-0.4, -0.55], [0.4, -0.55]].map(([ax, az], i) => (
            <group key={i} position={[ax, 0.08, az]}>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.06, 0.44, 8]} />
                <meshStandardMaterial color="#78350f" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.5, 0]} castShadow>
                <dodecahedronGeometry args={[0.22, 1]} />
                <meshStandardMaterial color={i % 2 === 0 ? "#15803d" : "#16a34a"} roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>
      ) : esEstadio ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          {/* Base exterior */}
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[2.6, 0.12, 2.2]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          {/* Cancha verde + línea central */}
          <mesh position={[0, 0.13, 0]} receiveShadow>
            <boxGeometry args={[1.65, 0.02, 1.15]} />
            <meshStandardMaterial color="#16a34a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <boxGeometry args={[0.03, 0.01, 1.15]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          {/* Graderías Norte, Sur, Occidental, Oriental */}
          <mesh position={[0, 0.28, -0.78]} castShadow>
            <boxGeometry args={[2.1, 0.34, 0.36]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.28, 0.78]} castShadow>
            <boxGeometry args={[2.1, 0.34, 0.36]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
          <mesh position={[-1.02, 0.28, 0]} castShadow>
            <boxGeometry args={[0.36, 0.34, 1.25]} />
            <meshStandardMaterial color="#dc2626" roughness={0.75} />
          </mesh>
          <mesh position={[1.02, 0.28, 0]} castShadow>
            <boxGeometry args={[0.36, 0.34, 1.25]} />
            <meshStandardMaterial color="#15803d" roughness={0.75} />
          </mesh>
          {/* 4 torres de iluminación */}
          {[[-1.12, -0.92], [1.12, -0.92], [-1.12, 0.92], [1.12, 0.92]].map(([tx, tz], i) => (
            <group key={i} position={[tx, 0.12, tz]}>
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.025, 0.035, 0.9, 6]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.92, 0]}>
                <boxGeometry args={[0.16, 0.08, 0.08]} />
                <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.5} />
              </mesh>
            </group>
          ))}
        </group>
      ) : esParqueLleras ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[1.8, 0.1, 1.8]} />
            <meshStandardMaterial color="#64748b" roughness={0.88} />
          </mesh>
          {Array.from({ length: 49 }, (_, idx) => {
            const col = idx % 7;
            const row = Math.floor(idx / 7);
            return (
              <mesh key={idx} position={[-0.78 + col * 0.26, 0.12, -0.78 + row * 0.26]} receiveShadow>
                <boxGeometry args={[0.24, 0.025, 0.24]} />
                <meshStandardMaterial color={(col + row) % 2 === 0 ? "#a8a29e" : "#78716c"} roughness={0.92} />
              </mesh>
            );
          })}
          <group position={[0, 0.14, 0]}>
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.34, 0.16, 24]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <cylinderGeometry args={[0.23, 0.23, 0.035, 24]} />
              <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.8 * neonInt} roughness={0.2} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.31, 0]}>
              <cylinderGeometry args={[0.045, 0.07, 0.24, 12]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.2 * neonInt} transparent opacity={0.88} />
            </mesh>
          </group>
          {[-0.55, 0.55].map((barX, idx) => (
            <group key={barX} position={[barX, 0.14, 0]}>
              <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.42, 0.42, 0.7]} />
                <meshStandardMaterial color={idx === 0 ? "#1e293b" : "#334155"} metalness={0.45} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.46, 0.035, 0.74]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.3, 0.356]}>
                <boxGeometry args={[0.36, 0.045, 0.025]} />
                <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.4 * neonInt} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.11, 0.38]}>
                <boxGeometry args={[0.34, 0.13, 0.025]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
            </group>
          ))}
          {[[-0.76, -0.76], [0.76, -0.76], [-0.76, 0.76], [0.76, 0.76]].map(([treeX, treeZ], idx) => (
            <group key={idx} position={[treeX, 0.12, treeZ]}>
              <mesh position={[0, 0.25, 0]} castShadow>
                <cylinderGeometry args={[0.045, 0.065, 0.5, 8]} />
                <meshStandardMaterial color="#78350f" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.58, 0]} castShadow>
                <dodecahedronGeometry args={[0.24, 1]} />
                <meshStandardMaterial color="#15803d" roughness={0.72} />
              </mesh>
            </group>
          ))}
        </group>
      ) : esEstadio ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.5, 0.2, 2.7]} />
            <meshStandardMaterial color="#64748b" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.22, 0]} receiveShadow>
            <boxGeometry args={[2.05, 0.04, 1.35]} />
            <meshStandardMaterial color="#16a34a" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.245, 0]}>
            <boxGeometry args={[0.025, 0.012, 1.18]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.247, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.012, 6, 24]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          {[
            { key: "norte", position: [0, 0.34, -0.91] as [number, number, number], size: [2.4, 0.28, 0.48] as [number, number, number] },
            { key: "sur", position: [0, 0.34, 0.91] as [number, number, number], size: [2.4, 0.28, 0.48] as [number, number, number] },
            { key: "occidental", position: [-1.25, 0.34, 0] as [number, number, number], size: [0.48, 0.28, 1.38] as [number, number, number] },
            { key: "oriental", position: [1.25, 0.34, 0] as [number, number, number], size: [0.48, 0.28, 1.38] as [number, number, number] },
          ].map((grada) => (
            <group key={grada.key} position={grada.position}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={grada.size} />
                <meshStandardMaterial color="#94a3b8" roughness={0.68} />
              </mesh>
              {[0, 1, 2].map((nivel) => (
                <mesh key={nivel} position={[0, 0.1 + nivel * 0.065, 0]}>
                  <boxGeometry args={[grada.size[0] * (1 - nivel * 0.08), 0.025, grada.size[2] * (1 - nivel * 0.08)]} />
                  <meshStandardMaterial color={nivel === 2 ? "#cbd5e1" : "#64748b"} roughness={0.62} />
                </mesh>
              ))}
            </group>
          ))}
          {[[-1.48, -1.08], [1.48, -1.08], [-1.48, 1.08], [1.48, 1.08]].map(([towerX, towerZ], idx) => (
            <group key={idx} position={[towerX, 0.2, towerZ]}>
              <mesh position={[0, 0.52, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.055, 1.04, 8]} />
                <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.38} />
              </mesh>
              <mesh position={[0, 1.08, 0]}>
                <boxGeometry args={[0.2, 0.12, 0.14]} />
                <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.3 * neonInt} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      ) : esArbolFrutal ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.1, 0.7, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <dodecahedronGeometry args={[0.38, 1]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
          <mesh position={[0.2, 0.68, 0.14]} castShadow>
            <dodecahedronGeometry args={[0.24, 1]} />
            <meshStandardMaterial color="#16a34a" roughness={0.8} />
          </mesh>
          <mesh position={[-0.18, 0.7, -0.12]} castShadow>
            <dodecahedronGeometry args={[0.25, 1]} />
            <meshStandardMaterial color="#22c55e" roughness={0.8} />
          </mesh>
          {[[0.22,0.72,0.28],[-0.2,0.75,0.26],[0.08,0.98,0.2],[0.26,0.68,-0.16],[-0.22,0.84,-0.18],[0.02,0.72,0.34]].map(([fx,fy,fz], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.25} />
            </mesh>
          ))}
        </group>
      ) : esPlantaJardin ? (
        <group position={[0, -alturaTotal / 2, 0]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.12, 0.24, 10]} />
            <meshStandardMaterial color="#b45309" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow>
            <dodecahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
          {[[0.1,0.38,0.08],[-0.1,0.36,0.09],[0,0.42,-0.09]].map(([fx,fy,fz], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color={idx === 1 ? "#facc15" : "#ec4899"} />
            </mesh>
          ))}
        </group>
      ) : (
        <mesh castShadow receiveShadow>
          <boxGeometry args={[diseno.ancho, alturaTotal, diseno.profundidad]} />
          <meshStandardMaterial
            key={textura ? "textured" : "flat"}
            color={textura ? "#ffffff" : diseno.colorFachada}
            map={textura?.map} bumpMap={textura?.bumpMap} bumpScale={0.04} roughnessMap={textura?.roughnessMap} aoMap={textura?.aoMap} aoMapIntensity={0.6}
            roughness={Math.max(0.78, diseno.rugosidad)}
            metalness={Math.min(0.12, diseno.metalicidad)}
          />
        </mesh>
      )}

      {!esLugarEmblematico && (
        <>
      {/* Cubierta según diseño */}
      {diseno.tipoTecho === 'plano' && (
        <group position={[0, alturaTotal / 2 + 0.04, 0]}>
          {/* Losa principal */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[diseno.ancho + 0.07, 0.08, diseno.profundidad + 0.07]} />
            <meshStandardMaterial color={diseno.colorTecho} roughness={0.85} />
          </mesh>
          {/* Parapeto perimetral estilo Comuna 13 / 20 de Julio */}
          {[
            { pos: [0, 0.075, (diseno.profundidad + 0.02) / 2], args: [diseno.ancho + 0.08, 0.09, 0.05] },
            { pos: [0, 0.075, -(diseno.profundidad + 0.02) / 2], args: [diseno.ancho + 0.08, 0.09, 0.05] },
            { pos: [(diseno.ancho + 0.02) / 2, 0.075, 0], args: [0.05, 0.09, diseno.profundidad + 0.02] },
            { pos: [-(diseno.ancho + 0.02) / 2, 0.075, 0], args: [0.05, 0.09, diseno.profundidad + 0.02] },
          ].map((m, idx) => (
            <mesh key={idx} position={m.pos as [number, number, number]} castShadow>
              <boxGeometry args={m.args as [number, number, number]} />
              <meshStandardMaterial color="#78716c" roughness={0.9} metalness={0.05} />
            </mesh>
          ))}
        </group>
      )}

      {diseno.tipoTecho === 'dos_aguas' && (
        <mesh
          position={[0, alturaTotal / 2 + 0.16, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
        >
          <coneGeometry args={[Math.max(diseno.ancho, diseno.profundidad) * 0.76, 0.32, 4]} />
          <meshStandardMaterial color={diseno.colorTecho} roughness={0.78} />
        </mesh>
      )}

      {diseno.tipoTecho === 'terraza_mirador' && (
        <group position={[0, alturaTotal / 2 + 0.04, 0]}>
          <mesh castShadow>
            <boxGeometry args={[diseno.ancho + 0.08, 0.07, diseno.profundidad + 0.08]} />
            <meshStandardMaterial color={diseno.colorTecho} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.1, diseno.profundidad / 2 + 0.02]}>
            <boxGeometry args={[diseno.ancho + 0.06, 0.12, 0.03]} />
            <meshStandardMaterial
              color={diseno.colorDetalles}
              emissive={diseno.colorNeon}
              emissiveIntensity={0.35 * neonInt}
            />
          </mesh>
          {diseno.mesasTerraza && (
            <mesh position={[0, 0.11, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 12]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          )}
        </group>
      )}

      {diseno.tipoTecho === 'pergola' && (
        <group position={[0, alturaTotal / 2 + 0.12, 0]}>
          {[-0.25, 0, 0.25].map((zBar) => (
            <mesh key={zBar} position={[0, 0.06, zBar]} castShadow>
              <boxGeometry args={[diseno.ancho + 0.1, 0.04, 0.06]} />
              <meshStandardMaterial color={diseno.colorTecho} />
            </mesh>
          ))}
        </group>
      )}

      {/* Ventanas por piso con marco profundo y vidrio oscuro reflectivo */}
      {Array.from({ length: Math.min(4, diseno.pisos) }).map((_, pisoIdx) => {
        const yOff =
          -alturaTotal / 2 + ((pisoIdx + 0.6) * alturaTotal) / Math.min(4, diseno.pisos);
        return (
          <group key={pisoIdx} position={[0, yOff, diseno.profundidad / 2 + 0.01]}>
            {[-diseno.ancho * 0.22, diseno.ancho * 0.22].map((xWin, wIdx) => (
              <group key={wIdx} position={[xWin, 0, 0]}>
                {/* Marco exterior con profundidad */}
                <mesh castShadow>
                  <boxGeometry args={[diseno.ancho * 0.23, 0.165, 0.032]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.4} />
                </mesh>
                {/* Vidrio oscuro reflectivo */}
                <mesh position={[0, 0, 0.012]}>
                  <boxGeometry args={[diseno.ancho * 0.185, 0.125, 0.014]} />
                  <meshStandardMaterial
                    color="#0f172a"
                    metalness={0.9}
                    roughness={0.15}
                    emissive="#fde68a"
                    emissiveIntensity={Math.min(0.35, windowGlow * 0.22)}
                  />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* Toldo comercial frontal */}
      {diseno.toldo && (
        <mesh
          position={[0, -alturaTotal * 0.12, diseno.profundidad / 2 + 0.13]}
          rotation={[0.35, 0, 0]}
          castShadow
        >
          <boxGeometry args={[diseno.ancho * 0.9, 0.04, 0.26]} />
          <meshStandardMaterial color={diseno.colorToldo} roughness={0.6} />
        </mesh>
      )}

      {/* Letrero Neón en fachada/techo */}
      {diseno.textoNeon && (
        <mesh position={[0, alturaTotal / 2 + 0.22, diseno.profundidad / 2 + 0.02]}>
          <boxGeometry args={[diseno.ancho * 0.85, 0.14, 0.04]} />
          <meshStandardMaterial
            color={diseno.colorNeon}
            emissive={diseno.colorNeon}
            emissiveIntensity={diseno.intensidadNeon * neonInt * 0.65}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Antena superior */}
      {diseno.antena && (
        <mesh position={[diseno.ancho * 0.28, alturaTotal / 2 + 0.26, -diseno.profundidad * 0.2]}>
          <cylinderGeometry args={[0.015, 0.02, 0.42, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
      )}

      {/* Vegetación / jardín en lote */}
      {diseno.vegetacion && (
        <mesh position={[-diseno.ancho * 0.35, -alturaTotal / 2 + 0.14, diseno.profundidad / 2 + 0.12]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#22c55e" roughness={0.85} />
        </mesh>
      )}

      {/* Luz puntual propia */}
      {diseno.luzPropia && (
        <pointLight
          position={[0, alturaTotal / 2 + 0.35, diseno.profundidad / 2 + 0.25]}
          color={diseno.colorLuzPropia}
          intensity={0.9 * neonInt}
          distance={2.6}
        />
      )}

      {/* Letreros LED y Pantallas 24/7 estilo Tokio pegados a la propiedad (clic para ampliar HD) */}
      {unidadesMultimedia
        .filter((u) => u.encendido && u.planActivo && u.publicado !== false)
        .map((u) => (
          <PantallaLedTokioMesh
            key={u.id}
            unidad={u}
            alturaTotal={alturaTotal}
            anchoEdificio={diseno.ancho}
            profundidadEdificio={diseno.profundidad}
            neonInt={neonInt}
            onSelectUnidad={onSelectUnidad}
          />
        ))}

        </>
      )}

      {(parcela.numero === 39 || parcela.id === 'P-39') && (
        <ModeloGlbSeguro
          url='/modelos/torre-marca.glb'
          posicion={[0, -alturaTotal / 2, 0]}
          escala={Math.max(diseno.ancho, diseno.profundidad) * 0.65}
          rotacionY={diseno.rotacionY || 0}
        />
      )}

      {/* Placa numerada de parcela P-01..P-25 */}
      {(mostrarEtiqueta || seleccionada) && (
        <Html position={[0, alturaTotal / 2 + 0.36, 0]} center zIndexRange={[5, 0]}>
          <button
            type="button"
            onClick={() => onSelectParcela?.(parcela)}
            className={`max-w-[96px] truncate whitespace-nowrap rounded border px-1 py-[1px] text-[8px] font-semibold opacity-90 backdrop-blur-sm transition hover:opacity-100 hover:scale-105 ${
              seleccionada
                ? 'scale-110 border-amber-300 bg-amber-500 text-slate-950'
                : 'border-cyan-400/50 bg-slate-950/90 text-cyan-200 hover:border-amber-400'
            }`}
          >
            {parcela.id}
            {diseno.textoNeon ? ` · ${diseno.textoNeon}` : ''}
          </button>
        </Html>
      )}
    </group>
  );
}


function ArquitecturaMaquetaInstanced({ parcelas, windowGlow }: { parcelas: ParcelaPropiedad[]; windowGlow: number }) {
  const casasRef = React.useRef<THREE.InstancedMesh>(null);
  const cornisasRef = React.useRef<THREE.InstancedMesh>(null);
  const ventanasRef = React.useRef<THREE.InstancedMesh>(null);
  const troncosRef = React.useRef<THREE.InstancedMesh>(null);
  const copasRef = React.useRef<THREE.InstancedMesh>(null);
  const postesRef = React.useRef<THREE.InstancedMesh>(null);

  const layout = React.useMemo(() => {
    const paleta = ["#e07a5f", "#f4a261", "#e9c46a", "#f1faee", "#457b9d", "#d66853", "#cbd5e1"];
    const pts: Array<[number, number, number, number, number, number]> = [
      [-3.55, 2.25, 0.62, 0.58, 0.56, 0.08], [-3.45, 1.55, 0.68, 0.72, 0.62, -0.06],
      [3.55, 2.2, 0.64, 0.55, 0.58, -0.08], [3.48, 1.5, 0.66, 0.74, 0.6, 0.06],
      [-3.5, 0.85, 0.7, 0.72, 0.64, 0.05], [-2.85, 1.05, 0.58, 0.64, 0.54, -0.04],
      [3.5, 0.72, 0.72, 0.85, 0.64, -0.05], [2.82, 1.02, 0.58, 0.62, 0.54, 0.04],
      [-3.42, -0.15, 0.74, 0.92, 0.66, 0.07], [-2.75, -0.35, 0.62, 0.78, 0.58, -0.05],
      [3.42, -0.18, 0.74, 0.95, 0.66, -0.07], [2.72, -0.38, 0.64, 0.8, 0.58, 0.05],
      [-3.32, -1.2, 0.76, 1.05, 0.68, 0.04], [-2.62, -1.35, 0.66, 0.88, 0.6, -0.06],
      [-1.95, -1.5, 0.58, 0.76, 0.54, 0.03], [3.32, -1.35, 0.76, 1.08, 0.68, -0.04],
      [2.62, -1.38, 0.66, 0.9, 0.6, 0.06], [1.95, -1.52, 0.58, 0.78, 0.54, -0.03],
      [-3.18, -2.28, 0.78, 1.12, 0.66, 0.06], [-2.45, -2.42, 0.68, 0.96, 0.6, -0.04],
      [-1.72, -2.52, 0.62, 0.84, 0.56, 0.05], [3.18, -2.3, 0.78, 1.15, 0.66, -0.06],
      [2.45, -2.44, 0.68, 0.98, 0.6, 0.04], [1.72, -2.54, 0.62, 0.86, 0.56, -0.05],
    ];
    const casas = pts
      .filter(([x, z]) => !parcelas.some((p) => Math.abs(p.x - x) < 0.85 && Math.abs(p.z - z) < 0.85))
      .map(([x, z, w, h, d, rotY], i) => ({ x, y: getAlturaTerraza(z, x) + h / 2, z, w, h, d, rotY, color: paleta[i % paleta.length] }));

    const ptsA: Array<[number, number, number]> = [
      [-3.85, 2.55, 0.95], [-3.1, 2.52, 0.8], [3.15, 2.52, 0.85], [3.85, 2.55, 1.0],
      [-3.82, 1.15, 1.05], [-2.25, 1.25, 0.75], [2.28, 1.25, 0.78], [3.82, 1.15, 1.05],
      [-3.78, 0.05, 1.1], [3.78, 0.05, 1.1], [-3.72, -1.0, 1.12], [-1.35, -1.1, 0.72],
      [1.38, -1.1, 0.72], [3.72, -1.0, 1.12], [-3.62, -2.05, 1.15], [-1.18, -2.15, 0.88],
      [1.18, -2.15, 0.88], [3.62, -2.05, 1.15], [-2.9, -2.95, 1.2], [-1.4, -3.0, 1.05],
      [0.0, -3.05, 1.15], [1.4, -3.0, 1.05], [2.9, -2.95, 1.2],
    ];
    const verdes = ["#2d6a4f", "#40916c", "#52b788", "#1b4332"];
    const arboles = ptsA
      .filter(
        ([x, z]) =>
          !(Math.abs(x - -3.75) < 1.15 && Math.abs(z - 2.92) < 0.95) &&
          !parcelas.some((p) => Math.abs(p.x - x) < 0.72 && Math.abs(p.z - z) < 0.72)
      )
      .map(([x, z, scale], i) => ({ x, y: getAlturaTerraza(z, x), z, scale, tono: verdes[i % verdes.length] }));

    const postes: Array<{ x: number; y: number; z: number }> = [];
    [2.62, 1.82, 0.52, -0.52, -1.62].forEach((z) => {
      for (let x = -3.6; x <= 3.6; x += 0.9) {
        if (Math.abs(x) >= 0.75) postes.push({ x: Number(x.toFixed(2)), y: getAlturaTerraza(z, x), z });
      }
    });
    return { casas, arboles, postes };
  }, [parcelas]);

  React.useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    layout.casas.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, c.rotY, 0);
      dummy.scale.set(c.w, c.h, c.d);
      dummy.updateMatrix();
      casasRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(c.color);
      casasRef.current?.setColorAt(i, color);

      dummy.position.set(c.x, c.y + c.h / 2 + 0.025, c.z);
      dummy.scale.set(c.w + 0.06, 0.05, c.d + 0.06);
      dummy.updateMatrix();
      cornisasRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(c.x + Math.sin(c.rotY) * (c.d / 2 + 0.008), c.y + c.h * 0.08, c.z + Math.cos(c.rotY) * (c.d / 2 + 0.008));
      dummy.scale.set(c.w * 0.48, c.h * 0.28, 0.02);
      dummy.updateMatrix();
      ventanasRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (casasRef.current) { casasRef.current.instanceMatrix.needsUpdate = true; if (casasRef.current.instanceColor) casasRef.current.instanceColor.needsUpdate = true; }
    if (cornisasRef.current) cornisasRef.current.instanceMatrix.needsUpdate = true;
    if (ventanasRef.current) ventanasRef.current.instanceMatrix.needsUpdate = true;

    layout.arboles.forEach((a, i) => {
      dummy.position.set(a.x, a.y + 0.14 * a.scale, a.z);
      dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
      dummy.scale.set(a.scale, a.scale, a.scale);
      dummy.updateMatrix();
      troncosRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(a.x, a.y + 0.36 * a.scale, a.z);
      dummy.rotation.set(0.2 * i, 0.5 * i, 0.1 * i);
      dummy.scale.set(a.scale, a.scale * 1.15, a.scale);
      dummy.updateMatrix();
      copasRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(a.tono);
      copasRef.current?.setColorAt(i, color);
    });
    if (troncosRef.current) troncosRef.current.instanceMatrix.needsUpdate = true;
    if (copasRef.current) { copasRef.current.instanceMatrix.needsUpdate = true; if (copasRef.current.instanceColor) copasRef.current.instanceColor.needsUpdate = true; }

    layout.postes.forEach((p, i) => {
      dummy.position.set(p.x, p.y + 0.09, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postesRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (postesRef.current) postesRef.current.instanceMatrix.needsUpdate = true;
  }, [layout]);

  return (
    <group>
      {layout.casas.length > 0 && (typeof window === "undefined" || window.localStorage.getItem("c13_ocultar_relleno_3d") !== "1") && (
        <>
          <instancedMesh ref={casasRef} args={[undefined, undefined, layout.casas.length]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial roughness={0.72} metalness={0.08} />
          </instancedMesh>
          <instancedMesh ref={cornisasRef} args={[undefined, undefined, layout.casas.length]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.55} metalness={0.12} />
          </instancedMesh>
          <instancedMesh ref={ventanasRef} args={[undefined, undefined, layout.casas.length]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={Math.max(0.15, windowGlow * 1.4)} roughness={0.25} />
          </instancedMesh>
        </>
      )}
      {layout.arboles.length > 0 && (
        <>
          <instancedMesh ref={troncosRef} args={[undefined, undefined, layout.arboles.length]} castShadow>
            <cylinderGeometry args={[0.035, 0.055, 0.28, 6]} />
            <meshStandardMaterial color="#6b4423" roughness={0.9} />
          </instancedMesh>
          <instancedMesh ref={copasRef} args={[undefined, undefined, layout.arboles.length]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial roughness={0.85} flatShading />
          </instancedMesh>
        </>
      )}
      {layout.postes.length > 0 && (
        <instancedMesh ref={postesRef} args={[undefined, undefined, layout.postes.length]} castShadow>
          <cylinderGeometry args={[0.015, 0.018, 0.18, 6]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} />
        </instancedMesh>
      )}
    </group>
  );
}

interface LoteNivelado {
  id: string;
  sector: 'San Javier' | '20 de Julio' | 'Las Independencias';
  x: number;
  z: number;
}

const LOTES_NIVELADOS_CORREDOR: LoteNivelado[] = (() => {
  const lotes: LoteNivelado[] = [];
  let idx = 1;
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const x = Number((gx * 1.08).toFixed(2));
      const z = Number((gz * 1.05).toFixed(2));
      const corredorX = -0.35 - z * 0.55;
      if (Math.abs(x - corredorX) < 0.9) continue;
      if (Math.abs(x) < 1.25 && z < -1.6) continue;
      const sector: LoteNivelado['sector'] =
        z >= 1.3 ? 'San Javier' : z >= -0.2 ? '20 de Julio' : 'Las Independencias';
      lotes.push({
        id: `LOT-${String(idx++).padStart(2, '0')}`,
        sector,
        x,
        z,
      });
    }
  }
  return lotes;
})();

function CorredorSanJavierIndependencias({
  mostrarLotes,
  modoPuntero,
  onMoverEnMapa,
}: {
  mostrarLotes: boolean;
  modoPuntero?: boolean;
  onMoverEnMapa?: (coords: { x: number; z: number }) => void;
}) {
  const tramosSendero = useMemo(
    () => [
      { pos: [-2.45, 0.978, 2.52] as [number, number, number], rotY: 0.42, len: 1.85, w: 0.42 },
      { pos: [-1.42, 0.978, 1.82] as [number, number, number], rotY: 0.46, len: 1.1, w: 0.44 },
      { pos: [-0.95, 1.406, 0.72] as [number, number, number], rotY: 0.46, len: 1.32, w: 0.44 },
      { pos: [-0.36, 1.856, -0.4] as [number, number, number], rotY: 0.46, len: 1.25, w: 0.44 },
      { pos: [0.18, 2.336, -1.48] as [number, number, number], rotY: 0.28, len: 1.15, w: 0.44 },
    ],
    []
  );

  return (
    <group>
      {/* Plazoleta nivelada Estación San Javier (Terraza 1 · y = 0.97) */}
      <mesh position={[-3.68, 0.972, 2.86]} receiveShadow>
        <boxGeometry args={[1.65, 0.014, 1.08]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      {/* Paso peatonal hacia Calle Principal (Cra. 99 / Cl. 40) */}
      {[-3.45, -3.28, -3.11].map((cx) => (
        <mesh key={cx} position={[cx, 1.024, 3.08]}>
          <boxGeometry args={[0.08, 0.008, 0.46]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* Ramales viales transversales 20 de Julio y Las Independencias */}
      <mesh position={[0.95, 1.403, 0.52]} receiveShadow>
        <boxGeometry args={[5.8, 0.012, 0.34]} />
        <meshStandardMaterial color="#334155" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.853, -0.52]} receiveShadow>
        <boxGeometry args={[6.8, 0.012, 0.3]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.333, -1.56]} receiveShadow>
        <boxGeometry args={[6.2, 0.012, 0.28]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.84} />
      </mesh>

      {/* Sendero peatonal continuo San Javier -> 20 de Julio -> Las Independencias */}
      {tramosSendero.map((tramo, idx) => (
        <mesh
          key={idx}
          position={tramo.pos}
          rotation={[0, tramo.rotY, 0]}
          receiveShadow
        >
          <boxGeometry args={[tramo.w, 0.014, tramo.len]} />
          <meshStandardMaterial color="#9a6b4c" roughness={0.78} />
        </mesh>
      ))}

      {/* Escalinatas de transición limpias entre terrazas */}
      {[
        { x: -1.16, yBase: 0.97, z: 1.32, altura: 0.43 },
        { x: -0.62, yBase: 1.4, z: 0.12, altura: 0.45 },
        { x: -0.05, yBase: 1.85, z: -0.98, altura: 0.48 },
        { x: 0.25, yBase: 2.33, z: -1.98, altura: 0.53 },
      ].map((esc, idx) => (
        <group key={idx} position={[esc.x, esc.yBase, esc.z]}>
          {[0, 1, 2, 3].map((step) => {
            const hStep = (esc.altura / 4) * (step + 1);
            return (
              <mesh
                key={step}
                position={[0, hStep / 2, 0.18 - step * 0.12]}
                receiveShadow
                castShadow
              >
                <boxGeometry args={[0.56, hStep, 0.13]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Lotes planos y nivelados para ubicar manualmente casas y comercios */}
      {LOTES_NIVELADOS_CORREDOR.map((lote) => {
        const baseY = getAlturaTerraza(lote.z, lote.x);
        const colorPad =
          lote.sector === 'San Javier'
            ? '#3b4a5e'
            : lote.sector === '20 de Julio'
              ? '#475569'
              : '#4b5563';
        return (
          <group
            key={lote.id}
            position={[lote.x, baseY + 0.006, lote.z]}
            onClick={(e) => {
              if (!modoPuntero || !onMoverEnMapa) return;
              e.stopPropagation();
              onMoverEnMapa({ x: lote.x, z: lote.z });
            }}
            onPointerOver={(e) => {
              if (!modoPuntero) return;
              e.stopPropagation();
              if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
            }}
          >
            <mesh receiveShadow>
              <boxGeometry args={[0.92, 0.012, 0.92]} />
              <meshStandardMaterial
                color={mostrarLotes ? '#0f172a' : colorPad}
                emissive={mostrarLotes ? '#0284c7' : '#000000'}
                emissiveIntensity={mostrarLotes ? 0.25 : 0}
                roughness={0.86}
              />
            </mesh>
            {mostrarLotes && (
              <mesh position={[0, 0.008, 0]}>
                <boxGeometry args={[0.94, 0.004, 0.94]} />
                <meshStandardMaterial
                  color="#38bdf8"
                  emissive="#22d3ee"
                  emissiveIntensity={0.65}
                  transparent
                  opacity={0.35}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function EscalinatasCentralesMaqueta({ windowGlow: _windowGlow }: { windowGlow: number }) {
  return null;
}

function LaderaComuna13GLB({
  onClickTerraza,
}: {
  onClickTerraza?: (e: { stopPropagation: () => void; point: THREE.Vector3 }) => void;
}) {
  const { scene } = useGLTF('/models/ladera-comuna13-opt.glb');
  const cloned = useMemo(() => scene.clone(), [scene]);
  return (
    <primitive
      object={cloned}
      position={[0, 0, 0]}
      rotation={[0, 0, 0]}
      receiveShadow
      castShadow
      onClick={onClickTerraza}
    />
  );
}
useGLTF.preload('/models/ladera-comuna13-opt.glb');

function LaderaYCasas({
  parcelas,
  unidades3D = [],
  onSelectUnidad,
  parcelaSeleccionadaId,
  mostrarParcelas,
  neonInt,
  windowGlow,
  onSelectParcela,
  climaActual = "soleado",
  modoPuntero = false,
  onMoverEnMapa,
}: {
  parcelas: ParcelaPropiedad[];
  unidades3D?: UnidadMultimediaCiudadela[];
  onSelectUnidad: (u: UnidadMultimediaCiudadela) => void;
  parcelaSeleccionadaId?: string | null;
  mostrarParcelas: boolean;
  neonInt: number;
  windowGlow: number;
  onSelectParcela?: (p: ParcelaPropiedad) => void;
  climaActual?: ClimaTipo;
  modoPuntero?: boolean;
  onMoverEnMapa?: (coords: { x: number; z: number }) => void;
}) {
  const handleTerrazaClick = (e: { stopPropagation: () => void; point: THREE.Vector3 }) => {
    if (!modoPuntero || !onMoverEnMapa) return;
    e.stopPropagation();
    onMoverEnMapa({
      x: Number(e.point.x.toFixed(2)),
      z: Number(e.point.z.toFixed(2)),
    });
  };

  return (
    <group>
      {/* Plinto y corte geológico estratificado */}
        <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[8.85, 0.08, 7.85]} /><meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.35} /></mesh>
        <mesh position={[0, 0.20, 0]} receiveShadow><boxGeometry args={[8.64, 0.24, 7.64]} /><meshStandardMaterial color="#231712" roughness={0.96} /></mesh>
        <mesh position={[0, 0.41, -0.02]} receiveShadow><boxGeometry args={[8.58, 0.18, 7.56]} /><meshStandardMaterial color="#3d2417" roughness={0.93} /></mesh>
        <mesh position={[0, 0.58, -0.04]} receiveShadow><boxGeometry args={[8.52, 0.16, 7.46]} /><meshStandardMaterial color="#6b3e26" roughness={0.9} /></mesh>
        <mesh position={[0, 0.74, -0.05]} receiveShadow><boxGeometry args={[8.46, 0.16, 7.38]} /><meshStandardMaterial color="#4a321f" roughness={0.88} /></mesh>
        {/* Ladera continua PBR generada en Blender 5.3 + Draco */}
      <Suspense fallback={null}>
        <LaderaComuna13GLB onClickTerraza={handleTerrazaClick} />
      </Suspense>
      {/* Terrazas verdes antiguas ocultas: reemplazadas por LaderaComuna13GLB (Blender 5.3) */}
      {/* Calle inferior frontal con demarcación */}
      <mesh position={[0, 0.99, 3.08]} receiveShadow>
        <boxGeometry args={[8.4, 0.06, 0.86]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      {[-2.1, -0.7, 0.7, 2.1, 3.4].map((x) => (
        <mesh key={x} position={[x, 1.025, 3.08]}>
          <boxGeometry args={[0.58, 0.015, 0.08]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}

      {/* Corredor limpio San Javier -> 20 de Julio -> Las Independencias + Lotes nivelados */}
      <CorredorSanJavierIndependencias
        mostrarLotes={mostrarParcelas}
        modoPuntero={modoPuntero}
        onMoverEnMapa={onMoverEnMapa}
      />

      {/* Relleno sin numeración eliminado */}


        {/* Propiedades parceladas */}
      {parcelas.map((parcela) => (
        <ParcelaMesh
          key={parcela.id}
          parcela={parcela}
          unidadesMultimedia={unidades3D.filter((u) => u.parcelaId === parcela.id)}
          onSelectUnidad={onSelectUnidad}
          seleccionada={parcelaSeleccionadaId === parcela.id}
          mostrarEtiqueta={mostrarParcelas}
          neonInt={neonInt}
          windowGlow={windowGlow}
          onSelectParcela={onSelectParcela}
        />
      ))}
      <group>
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (!onSelectParcela) return;
            const existente = parcelas.find(
              (par) =>
                par.id.toLowerCase().includes('mano') ||
                par.nombreLote.toLowerCase().includes('mano')
            );
            if (existente) {
              onSelectParcela(existente);
              return;
            }
            const manoEditable: ParcelaPropiedad = {
              id: 'OBJ-MANO',
              numero: 99,
              nombreLote: 'Monumento Mano (Ciudadela)',
              sector: 'Terraza 5 · Cima Mirador',
              x: 0,
              z: -2.5,
              nodoId: null,
              estado: 'destacada',
              diseno: {
                ancho: 0.85,
                profundidad: 0.65,
                altura: 1.6,
                pisos: 3,
                rotacionY: 0,
                colorFachada: '#bae6fd',
                colorTecho: '#0f172a',
                colorDetalles: '#38bdf8',
                colorVentanas: '#e0f2fe',
                rugosidad: 0.4,
                metalicidad: 0.3,
                tipoTecho: 'plano',
                textura: 'lisa',
                textoMural: 'MANO',
                textoNeon: 'MIRADOR MANO',
                colorNeon: '#38bdf8',
                intensidadNeon: 1.8,
                luzPropia: true,
                colorLuzPropia: '#38bdf8',
                toldo: false,
                colorToldo: '#0ea5e9',
                antena: false,
                vegetacion: false,
                mesasTerraza: false,
              },
            };
            onSelectParcela(manoEditable);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
          }}
        >
        </group>
        <mesh position={[0, 2.65, -2.55]}>
          <boxGeometry args={[1.65, 0.92, 0.08]} />
          <meshStandardMaterial color="#020617" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 2.65, -2.50]}>
          <planeGeometry args={[1.52, 0.80]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={1.6} />
        </mesh>
      </group>
      <Metrocable windowGlow={windowGlow} />
      <ClimaYObjetosVoladores clima={climaActual} esNocheOFestivo={windowGlow > 0.5} />
    </group>
  );
}

export function Diorama3D({
  seleccionadoId,
  onSeleccionar,
  parcelaSeleccionadaId,
  onSeleccionarParcela,
  forzarMostrarParcelas = false,
  ocultarPinesNegocio = false,
  modoPuntero = false,
  onMoverEnMapa,
}: {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
  parcelaSeleccionadaId?: string | null;
  onSeleccionarParcela?: (parcela: ParcelaPropiedad) => void;
  forzarMostrarParcelas?: boolean;
  ocultarPinesNegocio?: boolean;
  modoPuntero?: boolean;
  onMoverEnMapa?: (coords: { x: number; z: number }) => void;
}) {
  const { parcelas } = useParcelas3D();
  const [ocultarRelleno, setOcultarRelleno] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("c13_ocultar_relleno_3d") === "1";
  });
  React.useEffect(() => {
    const sync = () => setOcultarRelleno(window.localStorage.getItem("c13_ocultar_relleno_3d") === "1");
    window.addEventListener("storage", sync);
    window.addEventListener("c13-relleno-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("c13-relleno-change", sync);
    };
  }, []);
  const { estado: estadoMultimedia, actualizarUnidad3D } = useMultimediaLedCiudadela();
  const controlsRefZoom = useRef<any>(null);
  const aplicarZoom = (factor: number) => {
    const ctrl = controlsRefZoom.current;
    if (!ctrl || !ctrl.object || !ctrl.target) return;
    const cam = ctrl.object;
    const target = ctrl.target;
    const dir = cam.position.clone().sub(target);
    const nuevaDist = Math.max(1.4, Math.min(26, dir.length() * factor));
    dir.setLength(nuevaDist);
    cam.position.copy(target).add(dir);
    ctrl.update();
  };
  const [camPreset, setCamPreset] = useState<"aerea" | "escaleras" | "mano" | "comercio">("aerea");
  const [zoomFactor, setZoomFactor] = useState(1);
  const [gpsActivo, setGpsActivo] = useState<boolean>(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [posMovil, setPosMovil] = useState<{ x: number; z: number }>({ x: 0, z: 1.5 });

  React.useEffect(() => {
    if (!gpsActivo || typeof navigator === "undefined" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGpsCoords({ lat, lng });
        // Mapeo geografico Comuna 13 (6.2545, -75.6225) al plano 3D (-4..4)
        const nx = Math.max(-4, Math.min(4, Number(((lng + 75.6225) * 1800).toFixed(2))));
        const nz = Math.max(-4, Math.min(4, Number(((6.2545 - lat) * 1800).toFixed(2))));
        setPosMovil({ x: nx, z: nz });
      },
      () => setGpsActivo(false),
      { enableHighAccuracy: true, maximumAge: 3000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [gpsActivo]);
  const [unidadAmpliadaId, setUnidadAmpliadaId] = useState<string | null>(null);
  const unidadAmpliada = useMemo(
    () => (estadoMultimedia.unidades3D || []).find((u) => u.id === unidadAmpliadaId) || null,
    [estadoMultimedia.unidades3D, unidadAmpliadaId]
  );
  const [ambiente, setAmbiente] = useState<Ambiente>('dia');
  const [clima, setClima] = useState<ClimaTipo>('soleado');
  const [climaMedellinLabel, setClimaMedellinLabel] = useState<string>('Medellín · Auto');
  const [esSuperadminClima, setEsSuperadminClima] = useState(false);

  useEffect(() => {
    try {
      const auth = getAuth();
      const unsub = onAuthStateChanged(auth, (u) => {
        setEsSuperadminClima((u?.email || "").toLowerCase() === "portalcomuna13@gmail.com");
      });
      return () => unsub();
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    let activo = true;
    const aplicarTiempo = async () => {
      const franja = obtenerFranjaMedellin();
      if (activo) setAmbiente(franja.ambiente);
      const t = await obtenerTiempoRealMedellin();
      if (!activo) return;
      setAmbiente(t.ambiente);
      setClima(t.clima);
      setClimaMedellinLabel(
        `Medellín · ${t.fechaTexto} · ${t.horaTexto} · ${t.etiquetaAmbiente}${t.temperaturaC !== null ? " · " + t.temperaturaC + "°C" : ""} · ${t.etiquetaClima}${t.dolarCop !== null ? " · USD $" + t.dolarCop.toLocaleString("es-CO") : ""} (Auto)`
      );
    };
    aplicarTiempo();
    const id = window.setInterval(aplicarTiempo, 300000);
    return () => {
      activo = false;
      window.clearInterval(id);
    };
  }, []);

  const sincronizarClimaMedellin = async () => {
    try {
      const res = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=6.2476&longitude=-75.5658&current=temperature_2m,weather_code,is_day"
      );
      const data = await res.json();
      const cur = data?.current;
      if (cur) {
        const temp = Math.round(cur.temperature_2m ?? 24);
        const code = Number(cur.weather_code ?? 0);
        if (code >= 51) setClima("lluvia");
        else if (code >= 2) setClima("nublado");
        else setClima("soleado");
        const fr = obtenerFranjaMedellin(); setAmbiente(fr.ambiente);
        setClimaMedellinLabel(`Medellín hoy · ${temp}°C`);
      }
    } catch {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 18) setAmbiente("dia");
      else if (hour >= 18 && hour < 20) setAmbiente("atardecer");
      else setAmbiente("noche");
    }
  };

  // Integración Open-Meteo: Sincronización automática
  useEffect(() => {
    const syncAmbiente = async () => {
      try {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 18) setAmbiente('dia');
        else if (hour >= 18 && hour < 20) setAmbiente('atardecer');
        else setAmbiente('noche');
      } catch (e) {
        console.error('Error sincronizando clima Medellín', e);
      }
    };
    syncAmbiente();
    const interval = setInterval(syncAmbiente, 600000); // 10 min
    return () => clearInterval(interval);
  }, []);

  const [modoPines, setModoPines] = useState<ModoPines>('clave');
  const [verParcelas, setVerParcelas] = useState<boolean>(forzarMostrarParcelas);
  const cfg = useMemo(() => {
    const base = AMBIENTES[ambiente];
    if (clima === "nublado") return { ...base, fogDensity: base.fogDensity + 0.01, sunInt: base.sunInt * 0.72 };
    if (clima === "lluvia") return { ...base, fogDensity: base.fogDensity + 0.018, sunInt: base.sunInt * 0.55 };
    if (clima === "nieve") return { ...base, fog: "#e2e8f0", fogDensity: base.fogDensity + 0.012, sunInt: base.sunInt * 0.85 };
    return base;
  }, [ambiente, clima]);
  const mostrarParcelas = forzarMostrarParcelas || verParcelas;
  const { comercios: comerciosEditados } = useComercioYPlanoStore();
  const directorioVivo = useMemo(() => {
    return DIRECTORIO_33
      .filter((n) => {
        const ed = comerciosEditados[n.id];
        return !ed || (ed.visible !== false && !ed.eliminado);
      })
      .map((n) => {
        const ed = comerciosEditados[n.id];
        return ed ? { ...n, nombre: ed.nombre || n.nombre, telefono: ed.telefono || n.telefono, direccion: ed.direccion || n.direccion } : n;
      });
  }, [comerciosEditados]);

  const pinesVisibles = useMemo(() => {
    if (ocultarPinesNegocio) return [];
    if (modoPines === 'ocultos') {
      return seleccionadoId
        ? directorioVivo.filter((n) => n.id === seleccionadoId)
        : [];
    }
    if (modoPines === 'todos') {
      return directorioVivo;
    }
    return directorioVivo.filter(
      (n) => PINES_CLAVE_IDS.has(n.id) || n.id === seleccionadoId
    );
  }, [modoPines, seleccionadoId, ocultarPinesNegocio, directorioVivo]);

  const nodoActivo = useMemo(
    () =>
      ocultarPinesNegocio
        ? null
        : directorioVivo.find((n) => n.id === seleccionadoId) ?? null,
    [seleccionadoId, ocultarPinesNegocio, directorioVivo]
  );

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-slate-950">
      {/* Controles flotantes de ambiente, pines y parcelas */}
      <div className="pointer-events-auto absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-slate-950/85 p-2 backdrop-blur-md">
        {esSuperadminClima ? (
          (Object.keys(AMBIENTES) as Ambiente[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setAmbiente(key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                ambiente === key
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {AMBIENTES[key].label}
            </button>
          ))
        ) : (
          <span className="rounded-lg border border-cyan-500/40 bg-cyan-950/60 px-3 py-1 text-xs font-semibold text-cyan-200">
            {climaMedellinLabel}
          </span>
        )}

        {esSuperadminClima && (
          <>
            <span className="mx-1 h-4 w-px bg-slate-700" aria-hidden="true" />
            {(Object.keys(CLIMAS_META) as ClimaTipo[]).map((cl) => (
              <button
                key={cl}
                type="button"
                onClick={() => setClima(cl)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  clima === cl
                    ? "bg-sky-500 text-slate-950"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {CLIMAS_META[cl].label}
              </button>
            ))}
            <button
              type="button"
              onClick={sincronizarClimaMedellin}
              className="rounded-lg border border-sky-400/50 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              {climaMedellinLabel}
            </button>
          </>
        )}

        <span className="mx-1 h-4 w-px bg-slate-700" aria-hidden="true" />
        {PORTALES_ABIERTOS.map((portal) => (
          <a
            key={portal.nombre}
            href={portal.href}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
          >
            {portal.nombre}
          </a>
        ))}

        {!ocultarPinesNegocio && (
          <>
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
          </>
        )}

        {!forzarMostrarParcelas && (
          <button
            type="button"
            onClick={() => setVerParcelas((v) => !v)}
            className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
              verParcelas
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {verParcelas ? `Parcelas (${parcelas.length}) ON` : `Parcelas (${parcelas.length})`}
          </button>
        )}
      </div>

      {/* Ficha flotante del nodo seleccionado sobre el diorama */}
      {nodoActivo && (
        <div className="pointer-events-auto absolute bottom-4 right-4 z-10 max-w-xs rounded-xl border border-amber-400/40 bg-slate-950/90 p-3 text-xs text-slate-200 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
              {nodoActivo.categoria}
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

      {/* VISOR MODAL HD GIGANTE AL HACER CLIC SOBRE UN LETRERO O PANTALLA EN EL 3D */}
      {unidadAmpliada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={() => setUnidadAmpliadaId(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-cyan-400/70 bg-slate-950 shadow-[0_0_60px_rgba(34,211,238,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500 px-2 py-0.5 text-xs font-black text-slate-950">
                  {unidadAmpliada.tipo === 'pantalla_247' ? '��� PANTALLA 24/7 HD' : '⚡ LETRERO LED NEÓN'}
                </span>
                <span className="text-xs font-bold text-amber-300">{unidadAmpliada.parcelaId}</span>
                <span className="text-sm font-extrabold text-white">{unidadAmpliada.comercioNombre}</span>
              </div>
              <button
                type="button"
                onClick={() => setUnidadAmpliadaId(null)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                ✕ Cerrar
              </button>
            </div>

            {/* Pantalla gigante súper nítida */}
            <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 px-6 py-10 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                EMISIÓN ACTIVA · ANCLAJE {unidadAmpliada.anclaje.toUpperCase()}
              </div>

              <h3 className="text-2xl font-black tracking-wide text-white drop-shadow-[0_0_18px_rgba(34,211,238,0.85)] sm:text-4xl">
                {unidadAmpliada.textoMarquesina || unidadAmpliada.comercioNombre}
              </h3>

              <p className="mt-3 text-xs text-cyan-200/90 sm:text-sm">
                {unidadAmpliada.comercioNombre} · Propiedad {unidadAmpliada.parcelaId} · Plan{' '}
                {unidadAmpliada.estadoPago.toUpperCase()}
              </p>

              {/* Controles rápidos de posición en vivo desde el visor */}
              <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-left sm:grid-cols-6">
                <label className="text-[10px] text-slate-400">
                  Eje X
                  <input
                    type="number"
                    step="0.05"
                    value={unidadAmpliada.posicion3D.x}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        posicion3D: { ...unidadAmpliada.posicion3D, x: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Altura Y
                  <input
                    type="number"
                    step="0.05"
                    value={unidadAmpliada.posicion3D.y}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        posicion3D: { ...unidadAmpliada.posicion3D, y: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Prof. Z
                  <input
                    type="number"
                    step="0.05"
                    value={unidadAmpliada.posicion3D.z}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        posicion3D: { ...unidadAmpliada.posicion3D, z: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Giro Y (°)
                  <input
                    type="number"
                    step="15"
                    value={unidadAmpliada.rotacion.y}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        rotacion: { ...unidadAmpliada.rotacion, y: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Ancho
                  <input
                    type="number"
                    step="0.05"
                    min="0.2"
                    max="2.5"
                    value={unidadAmpliada.escala.ancho}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        escala: { ...unidadAmpliada.escala, ancho: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Alto
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="1.5"
                    value={unidadAmpliada.escala.alto}
                    onChange={(e) =>
                      actualizarUnidad3D(unidadAmpliada.id, {
                        escala: { ...unidadAmpliada.escala, alto: Number(e.target.value) },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/85 px-3 py-2 text-[11px] backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1">
          {(["aerea", "escaleras", "mano", "comercio"] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCamPreset(preset)}
              className={"rounded-lg px-2.5 py-1 font-bold uppercase " + (camPreset === preset ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-200 hover:bg-slate-700")}
            >
              {preset === "aerea" ? "Vista Aérea" : preset === "escaleras" ? "Escaleras" : preset === "mano" ? "Mirador Mano" : "Calle Comercio"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setGpsActivo((v) => !v)}
            className={"rounded-lg px-2.5 py-1 font-black " + (gpsActivo ? "bg-emerald-400 text-slate-950" : "border border-emerald-500/50 bg-emerald-500/15 text-emerald-300")}
          >
            {gpsActivo ? "● GPS En Vivo" : "Conectar GPS Real"}
          </button>
        </div>
        <div className="flex items-center gap-1">
          {gpsCoords && <span className="hidden text-[10px] text-emerald-300 sm:inline">{gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)}</span>}
          <button type="button" onClick={() => setPosMovil((p) => ({ ...p, x: Math.max(-4, p.x - 0.4) }))} className="rounded bg-slate-800 px-2.5 py-1 font-bold text-white">◀</button>
          <button type="button" onClick={() => setPosMovil((p) => ({ ...p, z: Math.max(-4, p.z - 0.4) }))} className="rounded bg-slate-800 px-2.5 py-1 font-bold text-white">▲</button>
          <button type="button" onClick={() => setPosMovil((p) => ({ ...p, z: Math.min(4, p.z + 0.4) }))} className="rounded bg-slate-800 px-2.5 py-1 font-bold text-white">▼</button>
          <button type="button" onClick={() => setPosMovil((p) => ({ ...p, x: Math.min(4, p.x + 0.4) }))} className="rounded bg-slate-800 px-2.5 py-1 font-bold text-white">▶</button>
        </div>
      </div>
      <div className="pointer-events-auto absolute bottom-16 right-3 z-30 flex flex-col gap-1.5 rounded-2xl border border-slate-700/80 bg-slate-950/90 p-1.5 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => aplicarZoom(0.72)}
          aria-label="Acercar zoom"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-amber-300 transition hover:bg-amber-400 hover:text-slate-950 active:scale-95"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => aplicarZoom(1.35)}
          aria-label="Alejar zoom"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-cyan-300 transition hover:bg-cyan-400 hover:text-slate-950 active:scale-95"
        >
          −
        </button>
      </div>
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ position: [8.2, 6.8, 8.2], fov: 35 }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <IluminacionYAtmosfera
          ambiente={ambiente}
          cfg={cfg}
          parcelasCount={parcelas.length}
        />

        <LaderaYCasas
          parcelas={parcelas}
          unidades3D={estadoMultimedia.unidades3D || []}
          onSelectUnidad={(u) => setUnidadAmpliadaId(u.id)}
          parcelaSeleccionadaId={parcelaSeleccionadaId}
          mostrarParcelas={mostrarParcelas}
          neonInt={cfg.neonInt}
          windowGlow={cfg.windowGlow}
          onSelectParcela={onSeleccionarParcela}
          modoPuntero={modoPuntero}
          onMoverEnMapa={onMoverEnMapa}
        />

        {pinesVisibles.map((nodo) => {
          const activo = seleccionadoId === nodo.id;
          return (
            <group key={nodo.id} position={nodo.coords}>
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
                  toneMapped={false}
                />
              </mesh>

              <Html position={[0, 0.72, 0]} center zIndexRange={[5, 0]}>
                <button
                  type="button"
                  onClick={() => onSeleccionar?.(nodo)}
                  className={`max-w-[100px] truncate whitespace-nowrap rounded-full border px-1.5 py-[1px] text-[8px] font-medium opacity-90 backdrop-blur-sm shadow transition hover:opacity-100 hover:scale-105 ${
                    activo
                      ? 'scale-110 border-amber-300 bg-amber-500 text-slate-950'
                      : 'border-white/25 bg-slate-950/90 text-white hover:border-amber-400'
                  }`}
                >
                  {nodo.nombre}
                </button>
              </Html>
            </group>
          );
        })}

                {/* Avatar Visitante / GPS en Vivo en la Ciudadela */}
        <mesh position={[posMovil.x, 0.35, posMovil.z]} castShadow>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={1.2} />
        </mesh>

        {forzarMostrarParcelas && (
            <group>
              <gridHelper args={[24, 24, "#22d3ee", "#1e293b"]} position={[0, 0.02, 0]} />
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.02, 0]}
                receiveShadow
                onClick={(e) => {
                  if (!modoPuntero || !onMoverEnMapa) return;
                  e.stopPropagation();
                  onMoverEnMapa({
                    x: Number(e.point.x.toFixed(2)),
                    z: Number(e.point.z.toFixed(2)),
                  });
                }}
              >
                <planeGeometry args={[24, 24]} />
                <meshStandardMaterial color="#0b1120" roughness={0.95} />
              </mesh>
            </group>
          )}
          <ZoomController zoomFactor={zoomFactor} />
        <OrbitControls ref={controlsRefZoom}
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={1.8}
          maxDistance={22}
          maxPolarAngle={Math.PI / 2.2}
          target={
            camPreset === "escaleras"
              ? [-1.2, 2.2, -1.5]
              : camPreset === "mano"
              ? [0, 2.8, -2.5]
              : camPreset === "comercio"
              ? [1.5, 1.2, 1.2]
              : [0, 1.6, -0.2]
          }
        />
            <AtmosferaCiudadela esNoche={ambiente === 'noche'} />
      <CieloClimaYVoladores3D ambiente={ambiente} clima={clima} />

      </Canvas>
    </div>
  );
}

export default Diorama3D;
