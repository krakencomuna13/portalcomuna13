---
name: ciudades-3d-smart-cities
description: Experto en Ciudades 3D, Smart Cities, mapas satelitales en tiempo real, arquitectura 3D/CAD/BIM, VR/AR geolocalizada, animacion de personajes/multitudes y cinematografia 3D/VFX. Usalo cuando se disene, modele, optimice o integre gemelos digitales, 3D Tiles, datos GIS/OSM, Blender, Three.js, React Three Fiber, WebXR, materiales PBR o postprocesado cinematografico.
---
# Ciudades 3D, Smart Cities y VFX Cinematografico

## Reglas tecnicas para este proyecto (Portal Comuna 13)
- **Conversion de ejes Blender -> Three.js:** El exportador glTF de Blender ya convierte Z-up a Y-up automaticamente. Nunca aplicar `rotation={[-Math.PI / 2, 0, 0]}` a un `.glb` exportado desde Blender; usar `rotation={[0, 0, 0]}` salvo un giro horizontal en Y.
- **Escala y recorte geografico:** No superponer una malla OSM/GIS de kilometros sobre un diorama compacto sin recortar el poligono de interes, escalar consistentemente y ocultar o reemplazar la base anterior para evitar colisiones de suelo (Z-fighting).
- **Optimizacion web/movil:** Comprimir `.glb` con Draco (`npx @gltf-transform/cli optimize --compress draco`) y envolver todo `useGLTF` en `<Suspense fallback={null}>`.
- **Flujo de ramas (Git Flow):** Siempre crear rama limpia desde `main` (`feat/...` o `fix/...`), validar `npx tsc --noEmit` antes de commit y abrir PR a `main`.
