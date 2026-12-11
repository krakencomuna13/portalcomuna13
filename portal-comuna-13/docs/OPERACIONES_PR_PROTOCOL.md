# Protocolo de Operaciones y Ramas

## Flujo de Trabajo
1. **Crear Rama**: `git checkout -b feature/firestore-rules` (o nombre descriptivo).
2. **Desarrollo**: Cambios en `firestore.rules` y lógica de Firebase en `src/lib/firestore.ts`.
3. **Verificación**:
   - `npx tsc --noEmit` para comprobar tipos.
   - `npm run build` para validar el empaquetado.
4. **PR**: Abrir PR hacia `main`.

## Título del PR
`feat: secure firestore collections and update access protocols`

## Descripción del PR
Implementación de reglas de seguridad en `firestore.rules` para las colecciones principales:
- `comercios`: lectura pública, escritura autenticada.
- `inventario`: lectura pública, escritura autenticada.
- `transacciones`: acceso exclusivo para usuarios autenticados.

Se añade documentación de flujo de ramas en `docs/OPERACIONES_PR_PROTOCOL.md`.
