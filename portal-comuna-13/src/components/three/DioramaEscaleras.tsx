'use client';

import React from 'react';
import { Diorama3D } from '@/components/Diorama3D';
import { NodoComuna13 } from '@/data/directorio33';

export interface DioramaEscalerasProps {
  seleccionadoId?: number | null;
  onSeleccionar?: (nodo: NodoComuna13) => void;
}

export default function DioramaEscaleras({
  seleccionadoId,
  onSeleccionar,
}: DioramaEscalerasProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Diorama3D
        seleccionadoId={seleccionadoId}
        onSeleccionar={onSeleccionar}
      />
    </div>
  );
}
