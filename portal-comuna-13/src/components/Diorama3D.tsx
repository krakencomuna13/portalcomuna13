'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { DIRECTORIO_33, NodoComuna13 } from '@/data/directorio33';
import {
  UnidadMultimediaCiudadela,
  useMultimediaLedCiudadela,
} from '@/data/multimediaLedCiudadela';
import {
  ParcelaPropiedad,
  TipoTextura,
  useParcelas3D,
} from '@/data/parcelas3D';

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

function crearTexturaFachada(
  tipo: TipoTextura,
  colorBase: string,
  colorDetalle: string,
  textoMural: string
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined' || tipo === 'lisa') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = colorBase;
  ctx.fillRect(0, 0, 256, 256);

  if (tipo === 'ladrillo') {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 256; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      const offset = (y / 24) % 2 === 0 ? 0 : 24;
      for (let x = offset; x < 256; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 24);
        ctx.stroke();
      }
    }
  } else if (tipo === 'madera') {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 4;
    for (let x = 0; x < 256; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  } else if (tipo === 'graffiti_mural') {
    const colores = ['#ec4899', '#22d3ee', '#facc15', '#a855f7', '#34d399'];
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = colores[i % colores.length];
      ctx.beginPath();
      ctx.arc(
        (i * 53) % 256,
        (i * 79) % 256,
        18 + (i % 4) * 9,
        0,
        Math.PI * 2
      );
      ctx.fill();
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

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function EscalerasElectricas({ neonInt }: { neonInt: number }) {
  const tramos = useMemo<TramoEscalera[]>(
    () => [
      { pos: [-1.12, 1.22, 1.75], rotY: -0.18 },
      { pos: [-0.95, 1.66, 0.72], rotY: -0.28 },
      { pos: [-0.18, 2.12, -0.32], rotY: -0.36 },
      { pos: [0.35, 2.58, -1.32], rotY: -0.22 },
    ],
    []
  );

  return (
    <group>
      {tramos.map((tramo, idx) => (
        <group key={idx} position={tramo.pos} rotation={[0, tramo.rotY, 0]}>
          <mesh position={[0, -0.18, 0.64]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.18, 0.42]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>

          <group rotation={[-0.36, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.78, 0.2, 1.38]} />
              <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
            </mesh>

            <mesh position={[0, 0.11, 0]}>
              <boxGeometry args={[0.52, 0.03, 1.3]} />
              <meshStandardMaterial
                color="#fb923c"
                emissive="#f97316"
                emissiveIntensity={0.25 * neonInt}
                roughness={0.4}
              />
            </mesh>

            <mesh position={[-0.34, 0.26, 0]}>
              <boxGeometry args={[0.045, 0.34, 1.34]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0.34, 0.26, 0]}>
              <boxGeometry args={[0.045, 0.34, 1.34]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>

            <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry
                args={[0.42, 0.42, 1.38, 18, 1, true, -Math.PI / 2, Math.PI]}
              />
              <meshStandardMaterial
                color="#f97316"
                roughness={0.42}
                metalness={0.1}
                side={THREE.DoubleSide}
              />
            </mesh>

            {[-0.65, 0, 0.65].map((offsetZ) => (
              <mesh key={offsetZ} position={[0, 0.38, offsetZ]}>
                <torusGeometry args={[0.42, 0.025, 8, 18, Math.PI]} />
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

  const dedos: Array<{
    pos: [number, number, number];
    size: [number, number, number];
    rotZ?: number;
  }> = [
    { pos: [-0.26, 0.42, 0], size: [0.1, 0.34, 0.14], rotZ: 0.28 },
    { pos: [-0.14, 0.62, 0], size: [0.1, 0.42, 0.14] },
    { pos: [-0.01, 0.67, 0], size: [0.1, 0.48, 0.14] },
    { pos: [0.12, 0.63, 0], size: [0.1, 0.44, 0.14] },
    { pos: [0.24, 0.54, 0], size: [0.09, 0.34, 0.14], rotZ: -0.1 },
  ];

  return (
    <group position={[0, 2.86, -2.35]}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.2, 1.35]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.28, 0.62]}>
        <boxGeometry args={[2.0, 0.12, 0.05]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#06b6d4"
          emissiveIntensity={0.45 * neonInt}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.32, -0.05]} castShadow>
        <boxGeometry args={[0.72, 0.24, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>

      <group ref={glowRef} position={[0, 0.46, -0.05]}>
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
          <mesh key={idx} position={d.pos} rotation={[0, 0, d.rotZ ?? 0]} castShadow>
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
      cabinaRef.current.position.x = Math.sin(t * 0.35) * 3.8;
    }
  });

  return (
    <group position={[0, 3.85, -0.35]} rotation={[0, 0.36, 0.14]}>
      <mesh>
        <boxGeometry args={[9.2, 0.025, 0.025]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>

      {[-4.3, 4.3].map((posX) => (
        <mesh key={posX} position={[posX, -1.3, 0]} castShadow>
          <boxGeometry args={[0.16, 2.6, 0.16]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      <group ref={cabinaRef} position={[0, 0, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[0.04, 0.36, 0.04]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.52, 0]} castShadow>
          <boxGeometry args={[0.56, 0.44, 0.44]} />
          <meshStandardMaterial color="#ef4444" roughness={0.38} />
        </mesh>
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

function ParcelaMesh({
  parcela,
  seleccionada,
  mostrarEtiqueta,
  neonInt,
  windowGlow,
  unidadesMultimedia = [],
  onSelectParcela,
}: {
  parcela: ParcelaPropiedad;
  seleccionada: boolean;
  mostrarEtiqueta: boolean;
  neonInt: number;
  windowGlow: number;
  unidadesMultimedia?: UnidadMultimediaCiudadela[];
  onSelectParcela?: (p: ParcelaPropiedad) => void;
}) {
  const { diseno, x, z } = parcela;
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
      textura?.dispose();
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

      {/* Volumen principal de la propiedad */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[diseno.ancho, alturaTotal, diseno.profundidad]} />
        <meshStandardMaterial
          key={textura ? 'textured' : 'flat'}
          color={textura ? '#ffffff' : diseno.colorFachada}
          map={textura}
          roughness={diseno.rugosidad}
          metalness={diseno.metalicidad}
        />
      </mesh>

      {/* Cubierta según diseño */}
      {diseno.tipoTecho === 'plano' && (
        <mesh position={[0, alturaTotal / 2 + 0.045, 0]} castShadow>
          <boxGeometry args={[diseno.ancho + 0.07, 0.09, diseno.profundidad + 0.07]} />
          <meshStandardMaterial color={diseno.colorTecho} roughness={0.82} />
        </mesh>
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

      {/* Ventanas por piso */}
      {Array.from({ length: Math.min(4, diseno.pisos) }).map((_, pisoIdx) => {
        const yOff =
          -alturaTotal / 2 + ((pisoIdx + 0.6) * alturaTotal) / Math.min(4, diseno.pisos);
        return (
          <group key={pisoIdx} position={[0, yOff, diseno.profundidad / 2 + 0.01]}>
            <mesh position={[-diseno.ancho * 0.22, 0, 0]}>
              <boxGeometry args={[diseno.ancho * 0.2, 0.14, 0.02]} />
              <meshStandardMaterial
                color={diseno.colorVentanas}
                emissive={diseno.colorVentanas}
                emissiveIntensity={windowGlow}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[diseno.ancho * 0.22, 0, 0]}>
              <boxGeometry args={[diseno.ancho * 0.2, 0.14, 0.02]} />
              <meshStandardMaterial
                color={diseno.colorVentanas}
                emissive={diseno.colorVentanas}
                emissiveIntensity={windowGlow}
                roughness={0.25}
              />
            </mesh>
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

      {/* Unidades Multimedia 3D (Letreros LED y Pantallas 24/7) — Solo activas si encendido && planActivo */}
      {unidadesMultimedia
        .filter((u) => u.encendido && u.planActivo)
        .map((u) => {
          const offsetAnclaje: [number, number, number] =
            u.anclaje === 'azotea_techo'
              ? [0, alturaTotal / 2 + 0.25, 0]
              : u.anclaje === 'lateral_izquierdo'
              ? [-diseno.ancho / 2 - 0.05, 0.05, 0]
              : u.anclaje === 'lateral_derecho'
              ? [diseno.ancho / 2 + 0.05, 0.05, 0]
              : u.anclaje === 'voladizo_calle'
              ? [diseno.ancho / 2 + 0.28, 0.12, diseno.profundidad / 2 + 0.12]
              : u.anclaje === 'totem_suelo'
              ? [diseno.ancho / 2 + 0.35, -alturaTotal / 2 + 0.35, diseno.profundidad / 2 + 0.25]
              : [0, 0.06, diseno.profundidad / 2 + 0.05];

          const rotAnclajeY =
            u.anclaje === 'lateral_izquierdo'
              ? -Math.PI / 2
              : u.anclaje === 'lateral_derecho'
              ? Math.PI / 2
              : 0;

          const posFinal: [number, number, number] = [
            offsetAnclaje[0] + (u.posicion3D?.x || 0),
            offsetAnclaje[1] + (u.posicion3D?.y || 0),
            offsetAnclaje[2] + (u.posicion3D?.z || 0),
          ];
          const rotFinal: [number, number, number] = [
            ((u.rotacion?.x || 0) * Math.PI) / 180,
            rotAnclajeY + ((u.rotacion?.y || 0) * Math.PI) / 180,
            ((u.rotacion?.z || 0) * Math.PI) / 180,
          ];
          const colorLed = u.tipo === 'pantalla_247' ? '#22d3ee' : '#f59e0b';

          return (
            <group key={u.id} position={posFinal} rotation={rotFinal}>
              <mesh castShadow>
                <boxGeometry args={[u.escala.ancho, u.escala.alto, 0.04]} />
                <meshStandardMaterial
                  color="#090d16"
                  emissive={colorLed}
                  emissiveIntensity={0.85 * neonInt}
                  roughness={0.25}
                />
              </mesh>
              <Html
                transform
                distanceFactor={2.6}
                position={[0, 0, 0.026]}
                zIndexRange={[4, 0]}
              >
                <div
                  className={`pointer-events-none flex items-center justify-center overflow-hidden rounded border px-1.5 py-0.5 text-center font-mono text-[8px] font-bold tracking-wider shadow-lg ${
                    u.tipo === 'pantalla_247'
                      ? 'border-cyan-400 bg-slate-950/95 text-cyan-200'
                      : 'border-amber-400 bg-black/95 text-amber-300'
                  }`}
                  style={{
                    width: `${Math.max(72, Math.round(u.escala.ancho * 120))}px`,
                    height: `${Math.max(22, Math.round(u.escala.alto * 90))}px`,
                  }}
                >
                  <span className="truncate">
                    {u.tipo === 'pantalla_247' ? '��� 24/7 · ' : '⚡ LED · '}
                    {u.textoMarquesina || u.comercioNombre}
                  </span>
                </div>
              </Html>
            </group>
          );
        })}

      {/* Placa numerada de parcela P-01..P-25 */}
      {(mostrarEtiqueta || seleccionada) && (
        <Html position={[0, alturaTotal / 2 + 0.36, 0]} center zIndexRange={[5, 0]}>
          <button
            type="button"
            onClick={() => onSelectParcela?.(parcela)}
            className={`max-w-[160px] truncate whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-bold shadow transition ${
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

function LaderaYCasas({
  parcelas,
  unidades3D = [],
  parcelaSeleccionadaId,
  mostrarParcelas,
  neonInt,
  windowGlow,
  onSelectParcela,
}: {
  parcelas: ParcelaPropiedad[];
  unidades3D?: UnidadMultimediaCiudadela[];
  parcelaSeleccionadaId?: string | null;
  mostrarParcelas: boolean;
  neonInt: number;
  windowGlow: number;
  onSelectParcela?: (p: ParcelaPropiedad) => void;
}) {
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
      <mesh position={[0, 0.88, 2.0]} receiveShadow>
        <boxGeometry args={[8.3, 0.18, 3.1]} />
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
      <mesh position={[0, 0.99, 3.08]} receiveShadow>
        <boxGeometry args={[8.2, 0.06, 0.86]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => (
        <mesh key={x} position={[x, 1.025, 3.08]}>
          <boxGeometry args={[0.6, 0.015, 0.08]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}

      {/* Propiedades parceladas */}
      {parcelas.map((parcela) => (
        <ParcelaMesh
          key={parcela.id}
          parcela={parcela}
          unidadesMultimedia={unidades3D.filter((u) => u.parcelaId === parcela.id)}
          seleccionada={parcelaSeleccionadaId === parcela.id}
          mostrarEtiqueta={mostrarParcelas}
          neonInt={neonInt}
          windowGlow={windowGlow}
          onSelectParcela={onSelectParcela}
        />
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
  parcelaSeleccionadaId,
  onSeleccionarParcela,
  forzarMostrarParcelas = false,
  ocultarPinesNegocio = false,
}: {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
  parcelaSeleccionadaId?: string | null;
  onSeleccionarParcela?: (parcela: ParcelaPropiedad) => void;
  forzarMostrarParcelas?: boolean;
  ocultarPinesNegocio?: boolean;
}) {
  const { parcelas } = useParcelas3D();
  const { estado: estadoMultimedia } = useMultimediaLedCiudadela();
  const [ambiente, setAmbiente] = useState<Ambiente>('dia');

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
  const cfg = AMBIENTES[ambiente];
  const mostrarParcelas = forzarMostrarParcelas || verParcelas;
  const pinesVisibles = useMemo(() => {
    if (ocultarPinesNegocio) return [];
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
  }, [modoPines, seleccionadoId, ocultarPinesNegocio]);

  const nodoActivo = useMemo(
    () =>
      ocultarPinesNegocio
        ? null
        : DIRECTORIO_33.find((n) => n.id === seleccionadoId) ?? null,
    [seleccionadoId, ocultarPinesNegocio]
  );

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-slate-950">
      {/* Controles flotantes de ambiente, pines y parcelas */}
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

        <LaderaYCasas
          parcelas={parcelas}
          unidades3D={estadoMultimedia.unidades3D || []}
          parcelaSeleccionadaId={parcelaSeleccionadaId}
          mostrarParcelas={mostrarParcelas}
          neonInt={cfg.neonInt}
          windowGlow={cfg.windowGlow}
          onSelectParcela={onSeleccionarParcela}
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
                />
              </mesh>

              <Html position={[0, 0.6, 0]} center zIndexRange={[5, 0]}>
                <button
                  type="button"
                  onClick={() => onSeleccionar?.(nodo)}
                  className={`max-w-[180px] truncate whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-lg transition ${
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
