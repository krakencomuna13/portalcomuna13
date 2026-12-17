# Arbol Genealogico e Interconectado del Ecosistema - Portal Comuna 13

> **Dominio oficial de produccion:** https://portalcomuna13.krakendigitalabs.com
> **Arquitectura base:** Next.js 14 (App Router) · TypeScript · Firebase Auth & Firestore · Three.js (React Three Fiber) · Resend · QR / NFC Dinamico.

---

## 1. Mapa Visual / Arbol Genealogico de Jerarquia y Roles

```text
NIVEL 0 - ADMINISTRADOR SUPERIOR (SUPERADMIN)
|  Ruta: /superadmin-c13
|  Acceso: Exclusivo portalcomuna13@gmail.com (SuperadminGuard + Firebase Auth)
|  Archivo nucleo: src/app/superadmin-c13/page.tsx
|
+-- NIVEL 1A - GOBIERNO DE CIUDADELA (Servicios Publicos y Catalogo)
|   |  Motor: src/data/gobernanzaCiudadela.ts
|   +-- Redes Maestras: Energia, Agua/Acueducto, Internet Fibra, Cable TV, Basuras
|   +-- Membresias y Planes: Basico, Comercio Activo 90/10, Turismo Pro
|   +-- Catalogo Oficial de Servicios Extra: Conectividad, Saneamiento, Visibilidad, Logistica
|   +-- Provision Individual: Activa/Suspende suministros por propiedad (P-01..P-NN)
|
+-- NIVEL 1B - MEDIOS, PANTALLAS LED Y CANAL 24/7
|   |  Componentes: src/components/multimedia/PanelLedCanal247.tsx
|   |  Motor: src/data/multimediaLedCiudadela.ts
|   +-- Pantallas LED en fachadas y Mano Neon
|   +-- Drones publicitarios (DRON-01) y Metrocable (MC-01)
|   +-- Asignacion de pantallas y canales multimedia a propiedades
|
+-- NIVEL 1C - ESTUDIO 3D & FABRICA DE OBJETOS
|   |  Ruta: /admin/parcelas (Protegida con SuperadminGuard)
|   |  Motor: src/data/parcelas3D.ts
|   |  Visor: src/components/Diorama3D.tsx (SSR-safe con next/dynamic)
|   +-- Catastro 3D: 25 Parcelas base (P-01..P-25) + creacion ilimitada de lotes
|   +-- Accesorios 3D: Toldos, focos, vegetacion, antenas, terrazas mirador, letreros neon 3D
|   +-- Planos Arquitectonicos: src/components/planos/EstudioPlanoPropiedad.tsx
|
+-- NIVEL 1D - CONSOLA DE PODERES, NFC Y GAMIFICACION
|   |  Motores: src/data/ciudadelaGamificada.ts + src/data/gamificacionComuna13.ts
|   +-- Gestor Cloud NFC (/nfc/[serial]): Tarjetas blancas, negras VIP y llaveros
|   +-- Poderes delegables (Crear, Modificar, Eliminar, Inventarios, Pagos, Eventos)
|   +-- Telemetria Smart City: GMV total, Split 10% Portal, Ranking en vivo
|
v (SEPARACION ESTRICTA DE ROLES EN GlobalSessionBar.tsx)
|
+-- NIVEL 2 - COMERCIO ALIADO (Independiente - Sin acceso a Superadmin ni Estudio 3D)
|   |  Rutas: /aliados/dashboard  |  /perfil/servicios
|   |  Acceso: Firebase Auth (rol === comercio)
|   |  Motor: src/data/comercioPlanoStore.ts + src/components/comercio/SuiteContableYComercial.tsx
|   +-- Perfil y Marca: Nombre comercial, RUT/NIT, WhatsApp, direccion, visibilidad
|   +-- Caja POS y Liquidacion: Split automatico 90% Aliado / 10% Portal (/api/pagos/liquidacion)
|   +-- Contabilidad y Tributos: CIIU Colombia, libro diario, facturas y notificaciones Resend
|   +-- Mi Local y Servicios (/perfil/servicios): Estado en vivo, pantalla LED asignada y solicitudes
|   +-- Progresion Comercial: Nivel 1 (Emprendedor) -> Eminencia Mundial
|
+-- NIVEL 3 - TURISTA / VISITANTE (Publico + Panel Personal)
    |  Rutas: /  |  /acceso  |  /turista/panel  |  /nfc/[serial]
    |  Componentes: src/components/portal/DirectorioNodos.tsx, FichaComercioDrawer.tsx
    +-- Diorama 3D Interactivo (Solo lectura): Dia, Atardecer, Noche Neon
    +-- Directorio de 33 Nodos Territoriales (src/data/directorio33.ts)
    +-- Interiores 3D Navegables: src/components/three/InteriorPropiedad3D.tsx
    +-- Pasaporte Digital (/turista/panel): Reservas, favoritos, Check-in QR, rangos
    +-- Resenas Verificadas: src/components/resenas/ModuloResenasVisitantes.tsx
    +-- Entrada Fisica NFC/QR (/nfc/[serial]): Redireccion dinamica sin regrabar chips
```

---

## 2. Flujo de Interconexion y Datos en Tiempo Real

| Origen | Canal / Persistencia | Destino(s) | Que sincroniza |
| :--- | :--- | :--- | :--- |
| `/admin/parcelas` (`parcelas3D.ts`) | `localStorage` + Evento + Firestore | Portada `/` (`Diorama3D.tsx`) y `/superadmin-c13` | Geometria, colores, texturas, accesorios y etiquetas `P-01..P-NN`. |
| `/superadmin-c13` (`gobernanzaCiudadela.ts`) | `localStorage` + Custom Event | `/perfil/servicios` | Estado de Energia, Agua, Internet, Cable, Basuras, Membresia y extras. |
| `/aliados/dashboard` (`comercioPlanoStore.ts`) | Store Reactivo + Firestore | `Diorama3D.tsx`, `DirectorioNodos.tsx`, `/`, `/turista/panel` | Nombre comercial, WhatsApp, direccion, visibilidad y facturas POS 90/10. |
| `/turista/panel` (`gamificacionComuna13.ts`) | Firestore | `/aliados/dashboard` y `/superadmin-c13` | Reservas reales, XP, rangos, GMV y liquidacion Split 90/10. |
| `/nfc/[serial]` | App Router + Firestore | `/`, Salas 3D y Comercios | Redireccion inmediata desde etiquetas fisicas NFC/QR. |

---

## 3. Reglas de Seguridad y Separacion de Mundos

1. **Portada publica (`/`):** Cero enlaces ni menciones a `/superadmin-c13`, `/admin/parcelas` ni comisiones del 10%.
2. **Superadmin (`portalcomuna13@gmail.com`):** Solo ve **Centro de Gobierno**, **Estudio 3D**, **Mapa Publico** y **Cerrar sesion**.
3. **Comercio Aliado:** Solo ve **Panel Comercio**, **Mi Local y Servicios**, **Mapa Publico** y **Cerrar sesion**.
4. **Turista:** Solo ve **Mi Panel Turista**, **Mapa Publico** y **Cerrar sesion**.
