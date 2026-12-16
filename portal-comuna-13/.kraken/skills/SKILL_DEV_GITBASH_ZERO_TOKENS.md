# SKILL: KRAKEN DEV — INGENIERÍA Y GIT BASH (CERO DESPERDICIO DE TOKENS)
- Entorno: Windows MINGW64 (~/portal-comuna-13).
- Regla de Buffer: Nunca generar bloques cat << 'EOF' de más de 45 líneas en un solo paso; dividir siempre en Parte 1 (>) y Parte 2 (>>).
- Regla Next.js / Vercel: Todo componente Three.js usa dynamic(..., { ssr: false }) y /* eslint-disable next/next/no-img-element */ cuando renderiza user.photoURL.
- Regla Firebase: import '@/lib/firebase/config'; const auth = getAuth();.
- Validación obligatoria antes de push: npx tsc --noEmit && npm run build.
