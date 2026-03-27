# Pequeños Universos

Un playground web-first de mini juegos para chicos y chicas. Pensado para arrancar simple y crecer con nuevas experiencias, edades y familias.

## Juegos

- **Busca y Encuentra** — Encontrar dibujitos escondidos entre muchos otros
- **Parejas del Bosque** — Juego de memoria con packs temáticos (animales, comida, vehículos)
- **Mesa de Dibujo** — Dibujo libre con colores, pinceles y sellos
- **Caminitos Mágicos** — Guiar una pieza por un sendero sin tocar los bordes
- **Rompecabezas** — Armar imágenes pieza a pieza con dificultad creciente

## Features

- PWA instalable en iPhone/iPad (funciona offline)
- Audio sintetizado en el navegador (Web Audio API, cero descargas)
- Celebraciones adaptativas (sparkles, confetti, emoji rain)
- Música de fondo procedural por juego
- Touch-optimized para iPad
- Sin ads, sin tracking, sin cuentas

## Tech Stack

- React 19 + TypeScript
- Vite 7
- Web Audio API (sonido sintetizado)
- CSS animations (sin librerías externas)
- vite-plugin-pwa (service worker + offline)

## Desarrollo

```bash
npm install
npm run dev
```

Para testear en iPad (misma red WiFi):

```bash
npm run dev -- --host 0.0.0.0
```

## Build

```bash
npm run build
```

## Agregar imágenes al rompecabezas

1. Crear una imagen de 1024x1536 (portrait, 2:3)
2. Guardarla en `public/` con prefijo `jigsaw-` (ej: `jigsaw-dinosaurios.jpg`)
3. Agregar la entrada en `src/games/JigsawGame.tsx` en el array `IMAGES`
4. Rebuild — el script `scripts/patch-sw.mjs` la incluye automáticamente en el cache offline

## Contribuir

Issues y PRs bienvenidos. El proyecto está pensado para que cualquier familia pueda forkearlo, agregar sus propias imágenes y juegos, y usarlo con sus hijos.

## Licencia

MIT
