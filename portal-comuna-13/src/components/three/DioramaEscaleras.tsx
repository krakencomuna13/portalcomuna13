import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { dioramaConfig } from '../../data/dioramaConfig';

const DioramaEscaleras: React.FC = () => {
  return (
    <Canvas>
      <PerspectiveCamera makeDefault position={[10, 10, 10]} />
      <OrbitControls />
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      
      {/* Representación conceptual */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4, 1, 4]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
      {/* Mirador Mano Neón */}
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[1]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" />
      </mesh>
    </Canvas>
  );
};

export default DioramaEscaleras;
