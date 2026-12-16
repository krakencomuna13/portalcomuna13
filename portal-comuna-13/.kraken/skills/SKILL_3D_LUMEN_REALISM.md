# SKILL: KRAKEN GO — ARQUITECTURA 3D FOTORREALISTA (ESTILO LUMEN STUDIO)
- Motor: react-three/fiber + react-three/drei (siempre cargado con next/dynamic y { ssr: false }).
- Iluminación Global: Usar <Environment preset="apartment" /> + <ContactShadows /> en el piso para contacto realista de patas de mesas/sillas y avatar.
- Materiales PBR:
  - Piso de madera: roughness={0.22}, metalness={0.15}, color #8c5832 con vetas y reflejo suave.
  - Cristal vitrina y ventanal: MeshPhysicalMaterial o transparent opacity={0.24} roughness={0.05} metalness={0.9}.
  - Rieles LED empotrados en techo: emissiveIntensity={2.5} con <pointLight> cálido (#fff1d6).
- Navegación Cinematográfica (Estilo Lumen Studio):
  - Barra inferior flotante tipo píldora translúcida (OVERVIEW, CAJA POS, VITRINA, MESAS) que interpola la cámara suavemente (lerp).
  - Etiquetas 3D limpias (distanceFactor={7}, occlude) para evitar que los carteles se monten unos encima de otros.
