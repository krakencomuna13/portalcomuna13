'use client';

import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

export interface EdificioConMarcaProps {
  id: string;
  nombre: string;
  categoria: string;
  posicion: [number, number, number];
  dimensiones?: [number, number, number];
  colorFachada?: string;
  colorAcento?: string;
  modoNoche?: boolean;
  seleccionado?: boolean;
  onSeleccionar?: (id: string) => void;
}

export default function EdificioConMarca({
  id,
  nombre,
  categoria,
  posicion,
  dimensiones = [0.95, 1.45, 0.9],
  colorFachada = '#1e293b',
  colorAcento = '#38bdf8',
  modoNoche = false,
  seleccionado = false,
  onSeleccionar,
}: EdificioConMarcaProps) {
  const [hovered, setHovered] = useState(false);
  const [ancho, alto, prof] = dimensiones;

  const texturaAviso = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#060b16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = colorAcento;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = colorAcento;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(categoria.toUpperCase(), 48, 76);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 64px sans-serif';
    ctx.fillText(nombre.slice(0, 28), 48, 178);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [nombre, categoria, colorAcento]);

  useEffect(() => {
    return () => {
      texturaAviso?.dispose();
    };
  }, [texturaAviso]);

  const mostrarTooltip = hovered || seleccionado;

  return (
    <group
      position={posicion}
      onClick={(e) => {
        e.stopPropagation();
        onSeleccionar?.(id);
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
      {/* Fachada principal con acabado vidrio/arquitectónico */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[ancho, alto, prof]} />
        <meshStandardMaterial
          color={colorFachada}
          roughness={0.28}
          metalness={0.55}
          emissive={modoNoche ? colorAcento : '#000000'}
          emissiveIntensity={modoNoche ? 0.18 : 0}
        />
      </mesh>

      {/* Franja luminosa de aviso 2D en fachada */}
      <mesh position={[0, alto * 0.26, prof / 2 + 0.02]}>
        <planeGeometry args={[ancho * 0.88, Math.min(0.28, alto * 0.22)]} />
        <meshStandardMaterial
          map={texturaAviso || undefined}
          emissive="#ffffff"
          emissiveMap={texturaAviso || undefined}
          emissiveIntensity={modoNoche ? 1.35 : 0.85}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Etiqueta limpia solo al pasar el cursor o seleccionar */}
      {mostrarTooltip && (
        <Html position={[0, alto / 2 + 0.32, 0]} center zIndexRange={[10, 0]}>
          <div className="whitespace-nowrap rounded-md border border-cyan-400/70 bg-slate-950/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
            {nombre} · <span className="text-cyan-300">{categoria}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
