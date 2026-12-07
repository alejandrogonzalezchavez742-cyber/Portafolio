# CLAUDE.md

## Resumen del proyecto

Portafolio personal de Alejandro González Chávez, escrito principalmente en español. El sitio principal es estático (HTML, CSS y JavaScript vanilla en `js/`), sin framework. El repositorio también contiene demos independientes dentro de `Proyectos/`.

El sitio está publicado en producción en https://pingui-dev.netlify.app. Netlify publica la raíz del repo (`publish = "."`) y en cada deploy ejecuta el build de `Proyectos/Clima` (ver `netlify.toml`). Todo lo que se sube a `main` queda público.

## Estructura

- `index.html`, `about.html`, `proyectos.html`, `certificados.html`, `aviso-privacidad.html`, `terminos.html`: páginas del portafolio. Todas usan `css/style-portafolio.css`.
- `sitemap.xml`, `robots.txt`, `googlee5e20b7aaba47979.html` y la meta `google-site-verification` de `index.html`: SEO y verificación de Google Search Console. No borres ni renombres los archivos de verificación.
- `llms.txt` (resumen del sitio para buscadores con IA) y los bloques JSON-LD de `index.html` (`Person` y `FAQPage`): si cambias servicios, páginas, demos, contacto o las preguntas frecuentes visibles, actualízalos para que digan lo mismo.
- Demos en `Proyectos/` (algunas tienen README propio; `Pro_music` tiene su propio `CLAUDE.md`):
  - `Clima`: React + Vite + Tailwind. Se compila con `npm --prefix Proyectos/Clima run build`, y el portafolio enlaza `Proyectos/Clima/dist/index.html`. `dist/` está versionado.
  - `Pro_music`: TypeScript. `src/ts/` compila a `src/js/` (versionado) con `npm run build`. No edites a mano `src/js/`.
  - `Culturama`, `Pro_Fokus`, `Pro_video`, `Ritmo`: HTML/CSS/JS sin build.

## Forma de trabajar

- Antes de cambiar una página, revisa sus enlaces a CSS, JavaScript e imágenes y conserva las rutas relativas existentes.
- Trata cada subcarpeta de `Proyectos/` como una demo potencialmente independiente. Revisa sus archivos y README locales antes de asumir cómo se ejecuta o qué tecnología utiliza.
- Mantén el contenido visible del portafolio en español, salvo que el usuario pida otro idioma.
- Conserva el estilo visual, la navegación y la estructura existentes; evita introducir dependencias o herramientas de build sin necesidad.
- Mantén las páginas adaptables y semánticas. Usa etiquetas HTML adecuadas, textos alternativos útiles y enlaces con atributos seguros cuando abran otra pestaña.
- No inventes datos personales, enlaces, certificados, resultados ni capacidades. Si un cambio requiere información ausente, deja el contenido existente o pregunta al usuario.
- Al editar recursos, comprueba que las rutas y nombres respeten mayúsculas, minúsculas y espacios tal como aparecen en el repositorio: Netlify distingue mayúsculas y minúsculas, Windows no.
- Si editas `css/proyectos.css`, incrementa el `?v=` de su `<link>` en `proyectos.html` para forzar la recarga en caché.
- Si añades o renombras una página o demo, actualiza `sitemap.xml` con la URL absoluta `https://pingui-dev.netlify.app/...` y dale a la página su `<meta name="description">` y su `<link rel="canonical">` con esa misma URL. Si cambias el contenido de una página, actualiza su `<lastmod>`. Netlify redirige (301) las páginas HTML cuya ruta lleva mayúsculas (como `Proyectos/...`) a su versión en minúsculas. En sitemap y canónicas usa la URL final (p. ej. `/proyectos/ritmo/`, `/proyectos/pro_video/video`). En los enlaces a las demos usa rutas en minúsculas con el archivo completo (`proyectos/ritmo/index.html`, `proyectos/pro_video/video.html`): una ruta terminada en `/` muestra la lista de archivos al abrir el sitio con `file://`. Comprueba cada URL con `curl -s -o /dev/null -w "%{http_code}"` (debe dar 200, no 301). Las imágenes y los CSS/JS no se redirigen: conserva su ruta exacta. Las 6 páginas principales tienen etiquetas Open Graph/Twitter con la imagen `assets/og-ach.png`; `og:title`, `og:description` y `og:url` repiten el `<title>`, la descripción y la URL canónica de cada página. Mantenlos sincronizados y añade el mismo bloque a las páginas nuevas. Las demos no tienen Open Graph.
- Imágenes del sitio principal: usa WebP (calidad ~85). La excepción es `assets/og-ach.png`, que se queda en PNG porque algunas redes no muestran WebP en las vistas previas.
- Codificación: todo es UTF-8, pero `index.html`, `about.html`, `js/contact-copy.js`, `README.md` y `CLAUDE.md` llevan BOM y el resto no. No añadas ni quites el BOM ni reescribas archivos completos como efecto secundario; prefiere ediciones puntuales.

## Comandos y validación

No hay tests. Linter: `npm --prefix lint run lint` (o `html`, `css`, `js`); la primera vez, `npm --prefix lint install`. Mantén las herramientas en `lint/`: un `package.json` en la raíz haría que Netlify las instale y publique. Para cambios en HTML/CSS, inspecciona el diff y confirma que las referencias a recursos sigan siendo válidas. Para probar en navegador, sirve el repo por HTTP (`python -m http.server 8000`): `Ritmo`, `Pro_video` y `Clima` no funcionan con `file://`. Tras subir a `main`, puedes comprobar el resultado en https://pingui-dev.netlify.app.

## Git

- Flujo: crea una rama (`feature/*`, `fix/*`, `chore/*`, `docs/*`, `perf/*`) desde `develop`; cuando el linter pase, intégrala en `develop` con `--no-ff` y súbela. Pasa `develop` a `main` solo cuando el usuario lo pida: cada push a `main` despliega en Netlify y consume créditos de build. Tras integrar, deja `develop` al día con `main` y borra las ramas ya integradas.
- Commits en español, en imperativo de tercera persona ("Añade…", "Corrige…"), sin prefijos de Conventional Commits.
- Mantén los cambios acotados a lo que pidió el usuario.
- No reviertas cambios ajenos ni sobrescribas trabajo local sin autorización explícita.
- Antes de terminar, resume los archivos modificados y las comprobaciones realizadas; indica con claridad si no fue posible validar visualmente.
