# WolfPlay

Interfaz de una plataforma de videos con exploración por categorías, búsqueda y biblioteca personal. Está hecha con HTML, CSS y JavaScript, sin dependencias ni proceso de build. Los videos se muestran incrustados desde YouTube.

## Funciones

- Catálogo cargado desde `videos.json`.
- Filtro por categorías y por favoritos.
- Búsqueda de videos.
- Biblioteca personal: panel para agregar y eliminar videos y categorías.
- Tema claro u oscuro.

## Uso local

Necesita un servidor HTTP, porque el catálogo se carga con `fetch` y no funciona al abrir `video.html` con `file://`. Sirve el portafolio desde su raíz:

```bash
python -m http.server 8000
```

Después visita `http://localhost:8000/Proyectos/Pro_video/video.html`.

Los cambios en la biblioteca y el tema se guardan en `localStorage` de ese navegador (claves `wolfplay-library-v1` y `wolfplay-theme-v1`). No se envían a un servidor ni se sincronizan entre dispositivos.

## Estructura

- `video.html`: página de la aplicación.
- `videos.json`: catálogo de videos (categoría, título, canal, fecha, favorito, URL de inserción e imagen).
- `js/api.js`: carga del catálogo.
- `js/main.js`: estado, biblioteca, tema e inicialización.
- `js/videos.js`, `js/categorias.js`, `js/buscar.js`: listado, filtros y búsqueda.
- `css/`, `img/`: estilos e imágenes.
