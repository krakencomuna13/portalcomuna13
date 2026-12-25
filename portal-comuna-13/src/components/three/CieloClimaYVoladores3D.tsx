'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type ClimaCiudadela = 'soleado' | 'nublado' | 'lluvia' | 'nieve';
export type AmbienteCiudadela = 'dia' | 'atardecer' | 'noche';

function NubeVolumetrica({
  position,
  scale = 1,
  color = '#f8fafc',
  velocidad = 0.25,
  opacidad = 0.9,
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  velocidad?: number;
  opacidad?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const baseX = position[0];

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.x = baseX + Math.sin(t * velocidad) * 1.4;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.9, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.95} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[-0.75, -0.12, 0.1]}>
        <sphereGeometry args={[0.68, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.95} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[0.78, -0.1, -0.08]}>
        <sphereGeometry args={[0.72, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.95} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[0.25, 0.35, 0.15]}>
        <sphereGeometry args={[0.58, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.95} transparent opacity={opacidad} />
      </mesh>
    </group>
  );
}

function ParticulasClima({ clima }: { clima: ClimaCiudadela }) {
  const esLluvia = clima === 'lluvia';
  const esNieve = clima === 'nieve';
  const count = esLluvia ? 320 : esNieve ? 240 : 0;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const semillas = useMemo(
    () =>
      Array.from({ length: 320 }, () => ({
        x: (Math.random() - 0.5) * 18,
        y: Math.random() * 11,
        z: (Math.random() - 0.5) * 18,
        vel: 0.7 + Math.random() * 0.9,
        fase: Math.random() * Math.PI * 2,
      })),
    []
  );

  useFrame(({ clock }, delta) => {
    if (!meshRef.current || count === 0) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < count; i++) {
      const p = semillas[i];
      if (esLluvia) {
        p.y -= dt * 11.5 * p.vel;
        p.x -= dt * 1.4;
        if (p.y < -0.5) {
          p.y = 10.5;
          p.x = (Math.random() - 0.5) * 18;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0.14);
        dummy.scale.set(0.028, 0.65, 0.028);
      } else {
        p.y -= dt * 1.65 * p.vel;
        const driftX = p.x + Math.sin(t * 0.9 + p.fase) * 0.45;
        if (p.y < -0.2) p.y = 10.5;
        dummy.position.set(driftX, p.y, p.z);
        dummy.rotation.set(t * 0.6, t * 0.4, 0);
        dummy.scale.setScalar(0.11);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      {esLluvia ? <boxGeometry args={[1, 1, 1]} /> : <dodecahedronGeometry args={[1, 0]} />}
      <meshBasicMaterial
        color={esLluvia ? '#7dd3fc' : '#f8fafc'}
        transparent
        opacity={esLluvia ? 0.68 : 0.92}
      />
    </instancedMesh>
  );
}

function DronRealista({ radio = 6.2, altura = 6.2, fase = 0 }: { radio?: number; altura?: number; fase?: number }) {
  const grupoRef = useRef<THREE.Group>(null);
  const rotoresRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.42 + fase;
    if (grupoRef.current) {
      grupoRef.current.position.set(
        Math.cos(t) * radio,
        altura + Math.sin(t * 2.2) * 0.28,
        Math.sin(t) * radio
      );
      grupoRef.current.rotation.y = -t;
    }
    if (rotoresRef.current) {
      rotoresRef.current.children.forEach((child) => {
        child.rotation.y += 0.55;
      });
    }
  });

  return (
    <group ref={grupoRef}>
      {/* Fuselaje aerodinámico */}
      <mesh castShadow>
        <boxGeometry args={[0.52, 0.14, 0.34]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.22} />
      </mesh>
      {/* Cámara gimbal inferior */}
      <mesh position={[0, -0.1, 0.1]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.4} />
      </mesh>
      {/* Brazos en X */}
      {[
        [-0.36, 0.04, -0.26],
        [0.36, 0.04, -0.26],
        [-0.36, 0.04, 0.26],
        [0.36, 0.04, 0.26],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x * 0.55, 0.02, z * 0.55]} rotation={[0, i === 0 || i === 3 ? -0.6 : 0.6, 0]}>
          <boxGeometry args={[0.42, 0.04, 0.05]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
      {/* Rotores giratorios con halo LED */}
      <group ref={rotoresRef}>
        {[
          [-0.36, 0.08, -0.26],
          [0.36, 0.08, -0.26],
          [-0.36, 0.08, 0.26],
          [0.36, 0.08, 0.26],
        ].map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.13, 0.17, 16]} />
              <meshBasicMaterial color="#22d3ee" side={THREE.DoubleSide} transparent opacity={0.85} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.28, 0.015, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function AveEstilizada({ radio = 7.4, altura = 7.1, fase = 0 }: { radio?: number; altura?: number; fase?: number }) {
  const ref = useRef<THREE.Group>(null);
  const alaIzq = useRef<THREE.Mesh>(null);
  const alaDer = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.55 + fase;
    if (ref.current) {
      ref.current.position.set(
        Math.cos(t) * radio,
        altura + Math.sin(t * 2) * 0.35,
        Math.sin(t) * (radio * 0.8)
      );
      ref.current.rotation.y = -t + Math.PI / 2;
    }
    const aleteo = Math.sin(clock.getElapsedTime() * 8 + fase) * 0.55;
    if (alaIzq.current) alaIzq.current.rotation.z = aleteo;
    if (alaDer.current) alaDer.current.rotation.z = -aleteo;
  });

  return (
    <group ref={ref} scale={0.75}>
      <mesh>
        <coneGeometry args={[0.08, 0.42, 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      <mesh ref={alaIzq} position={[-0.22, 0.02, 0]}>
        <boxGeometry args={[0.42, 0.03, 0.14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh ref={alaDer} position={[0.22, 0.02, 0]}>
        <boxGeometry args={[0.42, 0.03, 0.14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function CieloClimaYVoladores3D({
  clima,
  ambiente,
}: {
  clima: ClimaCiudadela;
  ambiente: AmbienteCiudadela;
}) {
  const esNoche = ambiente === 'noche';
  const esAtardecer = ambiente === 'atardecer';

  const estrellas = useMemo(() => {
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 34;
      arr[i * 3 + 1] = 6 + Math.random() * 12;
      arr[i * 3 + 2] = -14 + (Math.random() - 0.5) * 16;
    }
    return arr;
  }, []);

  const colorNube =
    clima === 'lluvia' ? '#475569' : clima === 'nublado' ? '#94a3b8' : esAtardecer ? '#fed7aa' : '#f8fafc';
  const cantidadNubes = clima === 'soleado' ? 2 : 4;

  return (
    <group>
      {/* Sol (Día / Atardecer) o Luna + Estrellas (Noche) */}
      {!esNoche ? (
        <group position={esAtardecer ? [-8.5, 6.2, -9] : [7.5, 10.2, -8]}>
          <mesh>
            <sphereGeometry args={[1.15, 24, 24]} />
            <meshBasicMaterial color={esAtardecer ? '#fb923c' : '#fde047'} />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.65, 24, 24]} />
            <meshBasicMaterial
              color={esAtardecer ? '#fdba74' : '#fef08a'}
              transparent
              opacity={0.28}
            />
          </mesh>
          <pointLight
            color={esAtardecer ? '#fb923c' : '#fff7ed'}
            intensity={esAtardecer ? 2.6 : 2.2}
            distance={28}
          />
        </group>
      ) : (
        <group>
          <group position={[-7.5, 9.8, -8]}>
            <mesh>
              <sphereGeometry args={[0.92, 24, 24]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh>
              <sphereGeometry args={[1.38, 24, 24]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.18} />
            </mesh>
            <pointLight color="#bae6fd" intensity={1.5} distance={26} />
          </group>
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={180}
                array={estrellas}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial color="#f8fafc" size={0.16} transparent opacity={0.85} />
          </points>
        </group>
      )}

      {/* Nubes volumétricas reales */}
      <NubeVolumetrica position={[-5.2, 8.6, -4.5]} scale={1.1} color={colorNube} velocidad={0.22} />
      <NubeVolumetrica position={[4.8, 9.1, -3.5]} scale={1.0} color={colorNube} velocidad={0.18} />
      {cantidadNubes > 2 && (
        <>
          <NubeVolumetrica position={[-0.6, 8.2, 2.2]} scale={1.15} color={colorNube} velocidad={0.16} />
          <NubeVolumetrica position={[2.8, 8.8, 4.5]} scale={0.92} color={colorNube} velocidad={0.2} />
        </>
      )}

      {/* Lluvia y nieve real con InstancedMesh */}
      <ParticulasClima clima={clima} />

      {/* Objetos voladores estilizados (drones + aves) */}
      <DronRealista radio={6.0} altura={5.8} fase={0} />
      <DronRealista radio={7.2} altura={6.8} fase={Math.PI} />
      <AveEstilizada radio={6.8} altura={7.4} fase={0.4} />
      <AveEstilizada radio={7.6} altura={7.9} fase={2.6} />
    </group>
  );
}
