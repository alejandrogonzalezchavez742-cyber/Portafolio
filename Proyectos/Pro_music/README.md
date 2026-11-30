# Fake Music

Demo estática de una interfaz de podcasts en español. Incluye búsqueda, biblioteca local, creación y eliminación de playlists y un reproductor de demostración sin audio real.

## Abrir la demo

Puedes abrir `music.html` directamente en un navegador o servir esta carpeta con un servidor estático. Para cargar el reset CSS y la fuente Open Sans enlazados desde CDN se necesita conexión a internet.

## Desarrollo

Requiere Node.js y npm para compilar TypeScript:

```sh
npm install
npm run typecheck
npm run build
```

`npm run build` compila `src/ts/interacciones.ts` a `src/js/interacciones.js`. La página carga el JavaScript generado desde `music.html`; edita el `.ts` y vuelve a compilar, no edites manualmente la salida.

## Estructura

- `music.html`: documento principal.
- `src/ts/interacciones.ts`: lógica de interacción escrita en TypeScript.
- `src/js/interacciones.js`: JavaScript generado para el navegador.
- `src/style/`: hojas de estilo; `grid/` contiene estilos de layout y tarjetas.
- `src/imagenes/`: recursos gráficos locales.
- `tsconfig.json`: compilación estricta a JavaScript ES2020.

## Datos guardados

La demo no usa servidor ni base de datos. Guarda preferencias en `localStorage` del navegador:

- `fake-music-library-v1`: episodios guardados como arreglo de nombres.
- `fake-music-playlists-v1`: playlists como objetos con un nombre y un arreglo de episodios.
