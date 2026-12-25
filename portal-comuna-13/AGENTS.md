# AGENTS.md - Portal Comuna 13 (3D / Metaverso / WebAR)
- Stack: Next.js 14 + React 18 + R3F v8 + Drei v9 + Three.js + @react-three/postprocessing.
- Rendimiento: 60 FPS en movil y escritorio usando InstancedMesh / <Instances> para geometria repetitiva.
- Escala WebXR/AR: 1 unidad = 1 metro, pivote en y = 0.
- Iluminacion y Postprocesado: <Environment> con <Lightformer>, <ContactShadows>, <EffectComposer> con <Bloom> y <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />.
- Validacion obligatoria antes de PR: npx tsc --noEmit && npm run build.
