# Ritmo

Tablero Kanban independiente para organizar actividades por estado y prioridad. Está hecho con HTML, CSS y JavaScript, sin dependencias ni proceso de build.

## Uso local

No requiere instalar dependencias. Para que el almacenamiento local funcione de forma consistente, sirve el portafolio por HTTP desde su raíz:

```bash
python -m http.server 8000
```

Después visita `http://localhost:8000/Proyectos/Ritmo/`.

Las tareas y la preferencia de tema se guardan en `localStorage` de ese navegador. No se envían a un servidor ni se sincronizan entre dispositivos.
