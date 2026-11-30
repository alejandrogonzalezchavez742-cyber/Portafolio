# Guía para trabajar en Fake Music

## Contexto

Fake Music es una demo estática de podcasts, escrita para una interfaz en español. Permite explorar episodios, buscar, guardar elementos en la biblioteca y administrar playlists. El reproductor solo simula el estado y el progreso; no reproduce audio ni se conecta a un backend.

Lee primero [README.md](./README.md) para conocer cómo abrir y compilar la demo.

## Estructura

- `music.html`: página de entrada y markup de navegación, secciones y episodios.
- `src/ts/interacciones.ts`: fuente TypeScript de la lógica de la interfaz.
- `src/js/interacciones.js`: salida compilada que carga `music.html`. No la edites manualmente; regénérala con `npm run build`.
- `src/style/`: estilos generales y responsive; `src/style/grid/` contiene los estilos de layout y tarjetas.
- `src/imagenes/`: logos, iconos y portadas locales.
- `package.json`, `package-lock.json`, `tsconfig.json`: scripts y configuración de TypeScript.
- `doc.txt`: notas originales del ejercicio de CSS Grid.

## Reglas de cambio

- Mantén el contenido visible de la interfaz en español.
- Edita `src/ts/interacciones.ts` como fuente de verdad y conserva `music.html` apuntando a `./src/js/interacciones.js`.
- Usa TypeScript estricto y las APIs del DOM; no introduzcas un framework o bundler sin que el proyecto lo necesite.
- Conserva las rutas relativas y la capitalización de los archivos de `src/imagenes/`.
- Mantén accesibles los controles: etiquetas, estados y foco por teclado.
- La persistencia es local al navegador. No cambies las claves ni la forma de los datos guardados sin migrar explícitamente los datos existentes:
  - `fake-music-library-v1`: arreglo de nombres de episodios (`string[]`).
  - `fake-music-playlists-v1`: arreglo de `{ name: string, tracks: string[] }`.
- No agregues servicios, endpoints ni capacidades de audio que la demo no tenga.

## Validación

Desde esta carpeta ejecuta:

```sh
npm run typecheck
npm run build
```

La compilación genera `src/js/interacciones.js`, que es el archivo ejecutado por el navegador. Después de cambios de comportamiento, abre `music.html` o sírvelo con un servidor estático y comprueba la interacción afectada.
