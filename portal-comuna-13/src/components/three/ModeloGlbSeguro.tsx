'use client';

import React, { Component, ReactNode, Suspense, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';

interface ErrorBoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function GlbMesh({
  url,
  posicion = [0, 0, 0],
  escala = 1,
  rotacionY = 0,
}: {
  url: string;
  posicion?: [number, number, number];
  escala?: number | [number, number, number];
  rotacionY?: number;
}) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as { isMesh?: boolean; castShadow?: boolean; receiveShadow?: boolean };
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  return <primitive object={scene} position={posicion} scale={escala} rotation={[0, rotacionY, 0]} />;
}

export interface ModeloGlbSeguroProps {
  url: string;
  posicion?: [number, number, number];
  escala?: number | [number, number, number];
  rotacionY?: number;
  fallback?: ReactNode;
}

export default function ModeloGlbSeguro({
  url,
  posicion = [0, 0, 0],
  escala = 1,
  rotacionY = 0,
  fallback = null,
}: ModeloGlbSeguroProps) {
  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GlbMesh url={url} posicion={posicion} escala={escala} rotacionY={rotacionY} />
      </Suspense>
    </GlbErrorBoundary>
  );
}
