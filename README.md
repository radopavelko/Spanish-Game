# Encuentra al ladrón

Un juego simple para aprender vocabulario en español. Voltea cartas hasta encontrar al ladrón escondido.

## How to run

This project is plain HTML/CSS/JS. For the best experience (module support and fetch safety), run a local server:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173 in your browser.

## Personalizar palabras

Edita `src/words.js` y agrega palabras en español con un `id` único y un `icon`. El campo `icon` puede ser un emoji o una ruta a una imagen (`.png`, `.svg`, `.jpg`).

## Pronunciación

Al voltear una carta, el navegador pronuncia la palabra en español usando la Web Speech API. El juego prefiere voces españolas más naturales cuando están disponibles y usa un ritmo ligeramente más lento para mayor claridad.

## Imágenes animadas

Cada carta muestra un icono animado relacionado con la palabra. Cambia el campo `icon` en `src/words.js` para usar otros íconos.

## Actividades

Debajo del tablero verás actividades rápidas para practicar vocabulario. Pulsa **Nueva actividad** para generar otra.

## Quick smoke test

```bash
node tests/smoke.mjs
```
