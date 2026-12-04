# Fokus

Aplicación para priorizar tareas y organizar sesiones de enfoque y descanso con un temporizador. Está hecha con HTML, CSS y JavaScript, sin dependencias ni proceso de build.

## Funciones

- Temporizador con tres modos: enfoque (25 min), descanso corto (5 min) y descanso largo (15 min).
- Música de fondo opcional y sonidos al iniciar, pausar y terminar el tiempo.
- Lista de tareas: crear, editar, eliminar, marcar como activa y borrar las completadas o todas.
- Al terminar una sesión de enfoque, la tarea activa se marca como completada.

## Uso local

No requiere instalar dependencias. Puedes abrir `index.html` directamente o servir el portafolio por HTTP desde su raíz:

```bash
python -m http.server 8000
```

Después visita `http://localhost:8000/Proyectos/Pro_Fokus/`.

Las tareas se guardan en `localStorage` de ese navegador (clave `tareas`). No se envían a un servidor ni se sincronizan entre dispositivos.

## Estructura

- `index.html`: página de la aplicación.
- `styles.css`: estilos.
- `js/script.js`: temporizador, modos y sonidos.
- `js/script-crud.js`: gestión de tareas.
- `imagenes/`, `sonidos/`: recursos gráficos y de audio.
