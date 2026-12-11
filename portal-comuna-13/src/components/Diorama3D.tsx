import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import DioramaEscaleras from '@/components/three/DioramaEscaleras';
import { useState } from 'react';

export default function Diorama3D() {
  const [selected, setSelected] = useState<any>(null);
  return (
    <div style={{ height: '600px', width: '100%' }}>
      <Canvas camera={{ position: [5, 5, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <DioramaEscaleras />
        <OrbitControls />
      </Canvas>
      {selected && (
        <div style={{ position: 'absolute', top: 20, right: 20, background: 'white', padding: 20 }}>
          <h2>{selected.name}</h2>
          <p>Split: 90% Aliado / 10% Portal</p>
          <button>Pagar NFC</button>
          <button onClick={() => setSelected(null)}>Cerrar</button>
        </div>
      )}
    </div>
  );
}
