'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

export default function AtmosferaCiudadela({
  esNoche = false,
}: {
  esNoche?: boolean;
}) {
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={esNoche ? 0.35 : 0.85}>
        <Lightformer
          form="ring"
          intensity={esNoche ? 1.2 : 2.2}
          color={esNoche ? '#38bdf8' : '#fff7ed'}
          scale={18}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={esNoche ? 0.8 : 1.5}
          color={esNoche ? '#c084fc' : '#bae6fd'}
          scale={[16, 8, 1]}
          position={[12, 6, -8]}
          rotation={[0, -Math.PI / 3, 0]}
        />
      </Environment>

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={esNoche ? 0.55 : 0.35}
        scale={32}
        blur={2.2}
        far={12}
        frames={1}
      />
    </>
  );
}
