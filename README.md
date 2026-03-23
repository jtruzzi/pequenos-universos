# Pequenos Universos

Un playground web-first para chicos y chicas, pensado para arrancar simple y crecer con nuevas
experiencias, edades y familias.

## Hoy

- Shell principal con identidad visual propia
- 3 mini experiencias jugables
- Progreso persistido en `localStorage`
- Configuracion PWA para instalarlo en iPhone/iPad

## Estructura

- `src/App.tsx`: orquestacion principal
- `src/screens/`: pantallas
- `src/games/`: mini juegos
- `src/components/`: piezas compartidas
- `src/hooks/`: estado persistente
- `src/data/`: catalogo y contenido base

## Desarrollo

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## QA iPad

Para probar rapido el shell en un navegador real local con viewport de iPad 10.2" horizontal:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
npm run qa:ipad
```

Eso abre una sesion de `agent-browser`, fija viewport `1080x810` y guarda una captura en
`dogfood-output/ipad-browser/home-ipad.png`.
