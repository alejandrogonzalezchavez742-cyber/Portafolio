# Portafolio de Alejandro González Chávez

Portafolio personal para presentar mi perfil, proyectos y certificaciones en desarrollo web y diseño UX/UI. El sitio está escrito en español con HTML, CSS y JavaScript sin frameworks, e incluye demos web independientes en la carpeta `Proyectos/`.

Sitio publicado: https://pingui-dev.netlify.app

## Contenido

- `index.html`: página principal y datos de contacto.
- `about.html`: información sobre el perfil.
- `proyectos.html`: selección de proyectos y enlaces a las demos.
- `certificados.html`: certificados.
- `aviso-privacidad.html` y `terminos.html`: aviso de privacidad y términos de uso.
- `css/`: estilos del sitio principal.
- `js/`: scripts del sitio principal (copiar datos de contacto y galería de imágenes de proyectos).
- `img/` y `assets/`: imágenes y recursos visuales.
- `sitemap.xml` y `robots.txt`: indexación en buscadores.
- `Proyectos/`: demos independientes: Clima, Ritmo, Culturama, Fokus (`Pro_Fokus`), Fake Music (`Pro_music`) y WolfPlay (`Pro_video`).
- `lint/`: herramientas de revisión de código (ver abajo).

## Cómo verlo

No se requiere instalación para el sitio principal. Puedes abrir `index.html` directamente en un navegador, pero se recomienda servirlo por HTTP: los enlaces a las demos y varias demos (Clima, Ritmo y WolfPlay) no funcionan bien como archivo `file://`.

Desde la raíz del repositorio:

```bash
python -m http.server 8000
```

Luego visita [http://localhost:8000](http://localhost:8000). Cada demo tiene su propio README con sus detalles.

La demo **Clima** usa React y Vite, así que no debe abrirse como archivo `file://`. Para desarrollarla, entra en `Proyectos/Clima` y ejecuta `npm install` y `npm run dev`.

La demo **Ritmo** es una aplicación independiente de HTML, CSS y JavaScript; no necesita instalar dependencias. Sus tareas y la preferencia de tema se guardan en el almacenamiento local del navegador.

## Despliegue en Netlify

El archivo `netlify.toml` configura el despliegue del portafolio completo desde la raíz del repositorio. Netlify instala las dependencias de Clima, genera `Proyectos/Clima/dist`, borra `Proyectos/Clima/node_modules` para no publicarlo y publica el resto de las páginas y recursos junto con esa demo.

1. Sube el repositorio a GitHub.
2. En Netlify, crea un sitio desde ese repositorio.
3. Deja el directorio base en la raíz y usa la configuración de `netlify.toml`: publica `.` y ejecuta el build de Clima.
4. Despliega el sitio. No necesitas configurar una API key para Open-Meteo.

## Revisión de código (linter)

Un linter es un programa que revisa el código automáticamente y avisa de errores o malas prácticas antes de publicar, como un corrector ortográfico para HTML, CSS y JavaScript. Detecta, por ejemplo, un `lang` inválido, imágenes sin `src`, atributos ARIA mal usados, selectores CSS duplicados o variables de JavaScript sin usar.

El portafolio usa tres herramientas, configuradas en la carpeta `lint/`:

| Herramienta | Revisa | Configuración |
|---|---|---|
| [html-validate](https://html-validate.org) | HTML del sitio principal y de las demos estáticas | `lint/htmlvalidate.json` |
| [Stylelint](https://stylelint.io) | CSS de `css/` | `lint/stylelint.config.json` |
| [ESLint](https://eslint.org) | JavaScript de `js/` | `lint/eslint.config.mjs` |

Las reglas buscan errores reales, no preferencias de formato. El aviso de BOM está desactivado porque algunos archivos lo llevan a propósito.

Requiere Node.js. Desde la raíz del repositorio:

```bash
npm --prefix lint install    # solo la primera vez
npm --prefix lint run lint   # revisa HTML, CSS y JavaScript
npm --prefix lint run html   # o solo una parte: html, css o js
```

Las herramientas viven en `lint/` y no en la raíz para que Netlify no las instale ni las publique: Netlify instala automáticamente las dependencias de un `package.json` situado en la raíz, y el sitio se publica desde la raíz completa. La demo Clima tiene su propio build y no se revisa con estas herramientas.

## Tecnologías

- HTML, CSS y JavaScript sin frameworks en el sitio principal y en la mayoría de las demos.
- React, Vite y Tailwind en la demo Clima, con su propio proceso de build.
- TypeScript en la demo Fake Music: `src/ts/` se compila a `src/js/`.
- Netlify para el despliegue.

## Flujo de trabajo con Git

- `main` es producción: cada push a `main` se publica en Netlify.
- `develop` integra los cambios ya revisados.
- El trabajo se hace en ramas `feature/*`, `fix/*`, `chore/*` o `docs/*` creadas desde `develop`, que se integran en `develop` cuando el linter pasa.
- `develop` se integra en `main` para publicar.

## Nota de estructura

Cada carpeta dentro de `Proyectos/` puede tener su propia organización y requisitos. Los cambios en una demo deben respetar sus rutas relativas a hojas de estilo, scripts e imágenes.
