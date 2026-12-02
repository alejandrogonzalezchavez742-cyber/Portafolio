# Portafolio de Alejandro González Chávez

Portafolio personal para presentar mi perfil, proyectos y certificaciones en desarrollo web y diseño UX/UI. El sitio está escrito en español y utiliza HTML y CSS; incluye demos web independientes en la carpeta `Proyectos/`.

## Contenido

- `index.html`: página principal y datos de contacto.
- `about.html`: información sobre el perfil.
- `proyectos.html`: selección de proyectos y enlaces a las demos.
- `certificados.html`: certificados.
- `css/`: estilos del sitio principal.
- `img/` y `assets/`: imágenes y recursos visuales.
- `Proyectos/`: demos independientes, como Clima, Ritmo, Culturama, Pro Fokus, Pro Music y Pro Video.

## Cómo verlo

No se requiere instalación para el sitio principal. Abre `index.html` directamente en un navegador.

Si prefieres servirlo localmente, desde la raíz del repositorio puedes ejecutar:

```bash
python -m http.server 8000
```

Luego visita [http://localhost:8000](http://localhost:8000). También puedes abrir directamente las páginas HTML de cada demo dentro de `Proyectos/`; revisa el README de la demo cuando exista.

La demo **Clima** usa React y Vite, así que no debe abrirse como archivo `file://`. Para desarrollarla, entra en `Proyectos/Clima` y ejecuta `npm install` y `npm run dev`.

La demo **Ritmo** es una aplicación independiente de HTML, CSS y JavaScript; no necesita instalar dependencias. Sus tareas y la preferencia de tema se guardan en el almacenamiento local del navegador.

## Despliegue en Netlify

El archivo `netlify.toml` configura el despliegue del portafolio completo desde la raíz del repositorio. Netlify instala las dependencias de Clima, genera `Proyectos/Clima/dist` y publica el resto de las páginas y recursos junto con esa demo.

1. Sube el repositorio a GitHub.
2. En Netlify, crea un sitio desde ese repositorio.
3. Deja el directorio base en la raíz y usa la configuración de `netlify.toml`: publica `.` y ejecuta el build de Clima.
4. Despliega el sitio. No necesitas configurar una API key para Open-Meteo.

## Tecnologías

- HTML
- CSS
- JavaScript en algunas demos

El proceso de build de Clima está definido en su propia carpeta; el resto del portafolio sigue siendo HTML y CSS estáticos.

## Nota de estructura

Cada carpeta dentro de `Proyectos/` puede tener su propia organización y requisitos. Los cambios en una demo deben respetar sus rutas relativas a hojas de estilo, scripts e imágenes.
