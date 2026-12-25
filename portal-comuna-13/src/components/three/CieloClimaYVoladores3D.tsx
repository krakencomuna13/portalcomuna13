'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type ClimaCiudadela = 'soleado' | 'nublado' | 'lluvia' | 'nieve';
export type AmbienteCiudadela = 'madrugada' | 'dia' | 'atardecer' | 'noche';

function NubeVolumetrica({
  position,
  scale = 1,
  color = '#f8fafc',
  velocidad = 0.14,
  opacidad = 0.82,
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
    ref.current.position.x = baseX + Math.sin(clock.getElapsedTime() * velocidad) * 1.1;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.75, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.96} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[-0.68, -0.1, 0.08]}>
        <sphereGeometry args={[0.56, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.96} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[0.68, -0.08, -0.06]}>
        <sphereGeometry args={[0.58, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.96} transparent opacity={opacidad} />
      </mesh>
      <mesh position={[0.2, 0.28, 0.1]}>
        <sphereGeometry args={[0.48, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.96} transparent opacity={opacidad} />
      </mesh>
    </group>
  );
}

function ParticulasClima({ clima, ambiente }: { clima: ClimaCiudadela; ambiente: AmbienteCiudadela }) {
  const esLluvia = clima === 'lluvia';
  const esNieve = clima === 'nieve';
  const count = esLluvia ? 380 : esNieve ? 240 : 0;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const semillas = useMemo(
    () =>
      Array.from({ length: 380 }, () => ({
        x: (Math.random() - 0.5) * 16,
        y: Math.random() * 10,
        z: (Math.random() - 0.5) * 16,
        vel: 0.75 + Math.random() * 0.85,
        tam: 0.55 + Math.random() * 0.85,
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
        p.y -= dt * 13 * p.vel;
        p.x -= dt * 1.1;
        if (p.y < -0.4) {
          p.y = 9.8;
          p.x = (Math.random() - 0.5) * 16;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0.1);
        dummy.scale.set(0.014, 0.42 * p.tam, 0.014);
      } else {
        p.y -= dt * 1.25 * p.vel;
        const driftX = p.x + Math.sin(t * 0.8 + p.fase) * 0.35;
        if (p.y < -0.2) p.y = 9.6;
        dummy.position.set(driftX, p.y, p.z);
        dummy.rotation.set(t * 0.4, t * 0.3, 0);
        dummy.scale.setScalar(0.055 * p.tam);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      {esLluvia ? <boxGeometry args={[1, 1, 1]} /> : <sphereGeometry args={[1, 8, 8]} />}
      <meshBasicMaterial
        color={esLluvia ? (ambiente === 'noche' ? '#7dd3fc' : '#bae6fd') : '#f8fafc'}
        transparent
        opacity={esLluvia ? 0.52 : 0.82}
      />
    </instancedMesh>
  );
}

function DronRealista({ radio = 6.2, altura = 6.0, fase = 0 }: { radio?: number; altura?: number; fase?: number }) {
  const grupoRef = useRef<THREE.Group>(null);
  const rotoresRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.38 + fase;
    if (grupoRef.current) {
      grupoRef.current.position.set(
        Math.cos(t) * radio,
        altura + Math.sin(t * 2.0) * 0.22,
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
    <group ref={grupoRef} scale={0.78}>
      <mesh castShadow>
        <boxGeometry args={[0.48, 0.12, 0.32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.09, 0.09]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.6} />
      </mesh>
      {[
        [-0.34, 0.03, -0.24],
        [0.34, 0.03, -0.24],
        [-0.34, 0.03, 0.24],
        [0.34, 0.03, 0.24],
      ].map(([x, , z], i) => (
        <mesh key={i} position={[x * 0.55, 0.02, z * 0.55]} rotation={[0, i === 0 || i === 3 ? -0.6 : 0.6, 0]}>
          <boxGeometry args={[0.38, 0.035, 0.045]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.28} />
        </mesh>
      ))}
      <group ref={rotoresRef}>
        {[
          [-0.34, 0.07, -0.24],
          [0.34, 0.07, -0.24],
          [-0.34, 0.07, 0.24],
          [0.34, 0.07, 0.24],
        ].map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.12, 0.155, 18]} />
              <meshBasicMaterial color="#22d3ee" side={THREE.DoubleSide} transparent opacity={0.82} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.25, 0.012, 0.035]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function AveEstilizada({ radio = 7.6, altura = 7.0, fase = 0 }: { radio?: number; altura?: number; fase?: number }) {
  const ref = useRef<THREE.Group>(null);
  const alaIzq = useRef<THREE.Mesh>(null);
  const alaDer = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.48 + fase;
    if (ref.current) {
      ref.current.position.set(
        Math.cos(t) * radio,
        altura + Math.sin(t * 2) * 0.3,
        Math.sin(t) * (radio * 0.8)
      );
      ref.current.rotation.y = -t + Math.PI / 2;
    }
    const aleteo = Math.sin(clock.getElapsedTime() * 7.5 + fase) * 0.5;
    if (alaIzq.current) alaIzq.current.rotation.z = aleteo;
    if (alaDer.current) alaDer.current.rotation.z = -aleteo;
  });

  return (
    <group ref={ref} scale={0.58}>
      <mesh>
        <coneGeometry args={[0.075, 0.38, 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      <mesh ref={alaIzq} position={[-0.2, 0.02, 0]}>
        <boxGeometry args={[0.38, 0.025, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh ref={alaDer} position={[0.2, 0.02, 0]}>
        <boxGeometry args={[0.38, 0.025, 0.12]} />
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
  const esNoche = ambiente === 'noche' || ambiente === 'madrugada';
  const esAtardecer = ambiente === 'atardecer';

  const estrellas = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = 4 + Math.random() * 16;
      arr[i * 3 + 2] = -18 + (Math.random() - 0.5) * 18;
    }
    return arr;
  }, []);

  const colorNube =
    clima === 'lluvia'
      ? '#475569'
      : clima === 'nublado'
      ? '#94a3b8'
      : esAtardecer
      ? '#fdba74'
      : esNoche
      ? '#1e293b'
      : '#ffffff';

  const mostrarNubes = clima !== 'soleado' || esAtardecer;

  return (
    <group>
      {/* Sol (Día / Atardecer) o Luna + Estrellas (Noche) más lejanos y estilizados */}
      {!esNoche ? (
        <group position={esAtardecer ? [-13.5, 6.4, -14] : [11.5, 11.2, -14]}>
          <mesh>
            <sphereGeometry args={[0.92, 24, 24]} />
            <meshBasicMaterial color={esAtardecer ? '#fb923c' : '#fef08a'} />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.45, 24, 24]} />
            <meshBasicMaterial
              color={esAtardecer ? '#fdba74' : '#fde047'}
              transparent
              opacity={0.22}
            />
          </mesh>
          <pointLight
            color={esAtardecer ? '#fb923c' : '#fff7ed'}
            intensity={esAtardecer ? 2.8 : 2.1}
            distance={36}
          />
        </group>
      ) : (
        <group>
          <group position={[-12.5, 10.6, -15]}>
            <mesh>
              <sphereGeometry args={[0.78, 24, 24]} />
              <meshBasicMaterial color="#f1f5f9" />
            </mesh>
            <mesh>
              <sphereGeometry args={[1.25, 24, 24]} />
              <meshBasicMaterial color="#7dd3fc" transparent opacity={0.14} />
            </mesh>
            <pointLight color="#bae6fd" intensity={1.35} distance={32} />
          </group>
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={260}
                array={estrellas}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial color="#e2e8f0" size={0.14} transparent opacity={0.9} />
          </points>
        </group>
      )}

      {/* Nubes más altas y alejadas para no tapar la ciudadela */}
      {mostrarNubes && (
        <>
          <NubeVolumetrica position={[-6.8, 8.8, -8.5]} scale={0.95} color={colorNube} velocidad={0.14} opacidad={esNoche ? 0.45 : 0.78} />
          <NubeVolumetrica position={[6.5, 9.2, -7.8]} scale={0.85} color={colorNube} velocidad={0.12} opacidad={esNoche ? 0.45 : 0.78} />
          {(clima === 'nublado' || clima === 'lluvia' || clima === 'nieve') && (
            <NubeVolumetrica position={[0.4, 9.4, -5.5]} scale={0.9} color={colorNube} velocidad={0.1} opacidad={esNoche ? 0.4 : 0.72} />
          )}
        </>
      )}

      {/* Lluvia y nieve finas y cinematográficas */}
      <ParticulasClima clima={clima} ambiente={ambiente} />

      {/* Flota aérea estilizada */}
      <DronRealista radio={6.0} altura={5.8} fase={0} />
      <DronRealista radio={7.4} altura={6.7} fase={Math.PI} />
      <AveEstilizada radio={7.0} altura={7.2} fase={0.5} />
      <AveEstilizada radio={8.0} altura={7.7} fase={2.8} />
    </group>
  );
}
