const storageKey = "wolfplay-library-v1";
const themeStorageKey = "wolfplay-theme-v1";
const contenedor = document.getElementById("videosContainer");
const botonTema = document.getElementById("themeToggle");
const iconoTema = document.getElementById("themeToggleIcon");
const etiquetaTema = document.getElementById("themeToggleLabel");
let toastTemporizador;
let videosGlobal = [];
let categoriasGlobal = [];
let categoriaActiva = "todo";
let textoBusqueda = "";

const nombresIniciales = {
    laravel: "Laravel",
    edteam: "EDteam",
    vscode: "VSCode",
    figma: "Figma",
    anime: "Anime",
    musica: "Música",
    desarrollo: "Desarrollo",
    errores: "Errores de laptop"
};

function aplicarTema(tema, guardarPreferencia) {
    const temaOscuro = tema === "dark";
    document.documentElement.dataset.theme = temaOscuro ? "dark" : "light";
    botonTema.setAttribute("aria-pressed", String(temaOscuro));
    botonTema.setAttribute("aria-label", temaOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    botonTema.title = temaOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    etiquetaTema.textContent = temaOscuro ? "Modo claro" : "Modo oscuro";
    iconoTema.classList.toggle("fa-sun", temaOscuro);
    iconoTema.classList.toggle("fa-moon", !temaOscuro);

    if (guardarPreferencia) {
        try {
            localStorage.setItem(themeStorageKey, temaOscuro ? "dark" : "light");
        } catch (error) {
            console.error("No se pudo guardar la preferencia del tema.", error);
            mostrarMensajeAdmin("No se pudo guardar el tema en este navegador.", true);
        }
    }
}

function inicializarTema() {
    let tema = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    try {
        const preferenciaGuardada = localStorage.getItem(themeStorageKey);
        if (preferenciaGuardada === "dark" || preferenciaGuardada === "light") {
            tema = preferenciaGuardada;
        }
    } catch (error) {
        console.error("No se pudo leer la preferencia del tema.", error);
    }
    aplicarTema(tema, false);
}

function mostrarEstado(mensaje, error) {
    contenedor.innerHTML = "";
    const item = document.createElement("li");
    item.className = `estado${error ? " estado--error" : ""}`;
    item.textContent = mensaje;
    contenedor.appendChild(item);
}

function guardarCambios(nuevosVideos, nuevasCategorias) {
    localStorage.setItem(storageKey, JSON.stringify({
        videos: nuevosVideos,
        categorias: nuevasCategorias
    }));
    videosGlobal = nuevosVideos;
    categoriasGlobal = nuevasCategorias;
}

function normalizarNombre(nombre) {
    return nombre.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function crearIdCategoria(nombre) {
    return normalizarNombre(nombre)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function crearIdVideo() {
    return `video-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function asegurarIdsVideos(videos) {
    const idsUsados = new Set();
    return videos.map(video => {
        let id = video.id;
        if (typeof id !== "string" || !id || idsUsados.has(id)) {
            id = crearIdVideo();
        }
        idsUsados.add(id);
        return { ...video, id };
    });
}

function obtenerCategoriasIniciales(videos) {
    const ids = [...new Set(videos.map(video => video.categoria))];
    return ids.map(id => ({
        id,
        nombre: nombresIniciales[id] || id.replace(/-/g, " ").replace(/\b\w/g, letra => letra.toUpperCase())
    }));
}

function actualizarContador(cantidad) {
    const contador = document.getElementById("contadorVideos");
    contador.textContent = `${cantidad} ${cantidad === 1 ? "video" : "videos"}`;
}

function actualizarSelectorVideosEliminar() {
    const selectorCategoria = document.getElementById("videoCategoriaEliminar");
    const selectorVideo = document.getElementById("videoEliminar");
    const categoriaId = selectorCategoria.value;
    const videoSeleccionado = selectorVideo.value;
    const videosCategoria = videosGlobal.filter(video => video.categoria === categoriaId);

    selectorVideo.replaceChildren();
    if (!categoriaId) {
        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = "Primero selecciona una categoría";
        selectorVideo.appendChild(opcion);
    } else if (videosCategoria.length === 0) {
        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = "No hay videos en esta categoría";
        selectorVideo.appendChild(opcion);
    } else {
        videosCategoria.forEach(video => {
            const opcion = document.createElement("option");
            opcion.value = video.id;
            opcion.textContent = `${video.titulo} — ${video.canal}`;
            selectorVideo.appendChild(opcion);
        });
        if (videosCategoria.some(video => video.id === videoSeleccionado)) {
            selectorVideo.value = videoSeleccionado;
        }
    }

    const categoriaDisponible = categoriasGlobal.some(categoria => categoria.id === categoriaId);
    const sinVideos = !categoriaDisponible || videosCategoria.length === 0;
    selectorVideo.disabled = sinVideos;
    document.querySelector("#formEliminarVideo button[type='submit']").disabled = sinVideos;
}

function renderizarCategorias() {
    const filtros = document.getElementById("filtrosCategorias");
    const menuCategorias = document.getElementById("menuCategorias");
    const selectorVideo = document.getElementById("videoCategoria");
    const selectorCategoriaEliminarVideo = document.getElementById("videoCategoriaEliminar");
    const categoriaEliminarVideo = selectorCategoriaEliminarVideo.value;
    const selectorEliminar = document.getElementById("categoriaEliminar");

    filtros.replaceChildren();
    menuCategorias.replaceChildren();
    selectorVideo.replaceChildren();
    selectorCategoriaEliminarVideo.replaceChildren();
    selectorEliminar.replaceChildren();

    const opcionCategoriaInicial = document.createElement("option");
    opcionCategoriaInicial.value = "";
    opcionCategoriaInicial.textContent = "Selecciona una categoría";
    selectorCategoriaEliminarVideo.appendChild(opcionCategoriaInicial);

    categoriasGlobal.forEach(categoria => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "superior__item";
        boton.dataset.categoria = categoria.id;
        boton.textContent = categoria.nombre;
        filtros.appendChild(boton);

        const enlace = document.createElement("a");
        enlace.className = "menu__itens menu-filtro";
        enlace.href = "#";
        enlace.dataset.categoria = categoria.id;
        enlace.innerHTML = '<i class="fa-solid fa-folder" aria-hidden="true"></i>';
        const nombre = document.createElement("span");
        nombre.textContent = categoria.nombre;
        enlace.appendChild(nombre);
        menuCategorias.appendChild(enlace);

        const opcionVideo = document.createElement("option");
        opcionVideo.value = categoria.id;
        opcionVideo.textContent = categoria.nombre;
        selectorVideo.appendChild(opcionVideo);

        const opcionCategoriaEliminar = document.createElement("option");
        opcionCategoriaEliminar.value = categoria.id;
        opcionCategoriaEliminar.textContent = categoria.nombre;
        selectorCategoriaEliminarVideo.appendChild(opcionCategoriaEliminar);

        if (!videosGlobal.some(video => video.categoria === categoria.id)) {
            const opcionEliminar = document.createElement("option");
            opcionEliminar.value = categoria.id;
            opcionEliminar.textContent = categoria.nombre;
            selectorEliminar.appendChild(opcionEliminar);
        }
    });

    if (categoriasGlobal.some(categoria => categoria.id === categoriaEliminarVideo)) {
        selectorCategoriaEliminarVideo.value = categoriaEliminarVideo;
    }
    selectorCategoriaEliminarVideo.disabled = categoriasGlobal.length === 0;
    actualizarSelectorVideosEliminar();

    const sinCategorias = categoriasGlobal.length === 0;
    const submitVideo = document.querySelector("#formVideo button[type='submit']");
    submitVideo.disabled = sinCategorias;
    selectorVideo.disabled = sinCategorias;

    const sinCategoriasVacias = selectorEliminar.options.length === 0;
    if (sinCategoriasVacias) {
        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = "No hay categorías vacías";
        selectorEliminar.appendChild(opcion);
    }
    selectorEliminar.disabled = sinCategoriasVacias;
    document.querySelector("#formEliminarCategoria button[type='submit']").disabled = sinCategoriasVacias;

    actualizarFiltrosActivos();
}

function actualizarFiltrosActivos() {
    document.querySelectorAll("[data-categoria]").forEach(control => {
        control.classList.toggle("activo", control.dataset.categoria === categoriaActiva);
    });
}

function renderizarVideos() {
    let videos = window.filtrarVideos(videosGlobal, categoriaActiva);
    if (textoBusqueda) {
        const consulta = normalizarNombre(textoBusqueda);
        videos = videos.filter(video => {
            const categoria = categoriasGlobal.find(item => item.id === video.categoria);
            return normalizarNombre(`${video.titulo} ${video.canal} ${categoria ? categoria.nombre : video.categoria}`)
                .includes(consulta);
        });
    }
    window.mostrarVideos(videos, contenedor);
    actualizarContador(videos.length);
}

function mostrarMensajeAdmin(mensaje, error) {
    const estado = document.getElementById("adminStatus");
    estado.textContent = mensaje;
    estado.classList.toggle("admin-status--error", Boolean(error));
}

function mostrarToastConfirmacion(mensaje) {
    const toast = document.getElementById("toastConfirmacion");
    document.getElementById("toastMensaje").textContent = mensaje;
    toast.classList.add("toast--visible");
    toast.setAttribute("aria-hidden", "false");
    window.clearTimeout(toastTemporizador);
    toastTemporizador = window.setTimeout(() => {
        toast.classList.remove("toast--visible");
        toast.setAttribute("aria-hidden", "true");
    }, 3500);
}

function persistirYActualizar(videos, categorias) {
    try {
        guardarCambios(videos, categorias);
        renderizarCategorias();
        renderizarVideos();
        return true;
    } catch (error) {
        console.error("No se pudieron guardar los cambios en este navegador.", error);
        mostrarMensajeAdmin("No se pudieron guardar los cambios. Revisa el almacenamiento del navegador.", true);
        return false;
    }
}

function obtenerUrlEmbed(urlTexto) {
    let url;
    try {
        url = new URL(urlTexto);
    } catch {
        throw new Error("Escribe un enlace válido de YouTube.");
    }

    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    let id = "";
    if (host === "youtu.be") {
        id = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
        const partes = url.pathname.split("/").filter(Boolean);
        if (url.pathname === "/watch") {
            id = url.searchParams.get("v") || "";
        } else if (["embed", "shorts", "live"].includes(partes[0])) {
            id = partes[1] || "";
        }
    }

    if (!/^[\w-]{11}$/.test(id)) {
        throw new Error("El enlace debe apuntar a un video de YouTube válido.");
    }
    return `https://www.youtube.com/embed/${id}`;
}

async function iniciar() {
    mostrarEstado("Cargando videos...");
    try {
        const videosBase = await window.obtenerVideos();
        const guardado = localStorage.getItem(storageKey);

        if (guardado) {
            const datos = JSON.parse(guardado);
            if (!datos || !Array.isArray(datos.videos) || !Array.isArray(datos.categorias)) {
                throw new Error("Los datos guardados en este navegador no tienen un formato válido.");
            }
            videosGlobal = asegurarIdsVideos(datos.videos);
            categoriasGlobal = datos.categorias;
            if (videosGlobal.some((video, indice) => video.id !== datos.videos[indice].id)) {
                guardarCambios(videosGlobal, categoriasGlobal);
            }
        } else {
            videosGlobal = asegurarIdsVideos(videosBase);
            categoriasGlobal = obtenerCategoriasIniciales(videosBase);
            guardarCambios(videosGlobal, categoriasGlobal);
        }

        renderizarCategorias();
        renderizarVideos();
        window.inicializarBuscador(texto => {
            textoBusqueda = texto.trim();
            renderizarVideos();
        });
    } catch (error) {
        const mensaje = window.location.protocol === "file:"
            ? "Para cargar videos.json, inicia un servidor local y abre la página desde http://localhost."
            : "No se pudo cargar la biblioteca. Comprueba videos.json y el almacenamiento local del navegador.";
        mostrarEstado(mensaje, true);
        console.error(error);
    }
}

document.querySelector(".superior__seccion__container").addEventListener("click", evento => {
    const control = evento.target.closest("[data-categoria]");
    if (!control) return;
    categoriaActiva = control.dataset.categoria;
    actualizarFiltrosActivos();
    renderizarVideos();
});

document.querySelector(".menu__lista").addEventListener("click", evento => {
    const control = evento.target.closest("[data-categoria]");
    if (!control) return;
    evento.preventDefault();
    categoriaActiva = control.dataset.categoria;
    actualizarFiltrosActivos();
    renderizarVideos();
});

botonTema.addEventListener("click", () => {
    const temaActual = document.documentElement.dataset.theme;
    aplicarTema(temaActual === "dark" ? "light" : "dark", true);
});

const pestañasAdmin = [...document.querySelectorAll("[data-admin-tab]")];
const panelesAdmin = [...document.querySelectorAll(".admin-panel__vista")];

function seleccionarPestañaAdmin(pestaña) {
    pestañasAdmin.forEach(opcion => {
        const seleccionada = opcion === pestaña;
        opcion.classList.toggle("activo", seleccionada);
        opcion.setAttribute("aria-selected", String(seleccionada));
        opcion.tabIndex = seleccionada ? 0 : -1;
    });
    panelesAdmin.forEach(panel => {
        panel.hidden = panel.id !== pestaña.getAttribute("aria-controls");
    });
}

document.querySelector(".admin-panel__tabs").addEventListener("click", evento => {
    const pestaña = evento.target.closest("[data-admin-tab]");
    if (pestaña) seleccionarPestañaAdmin(pestaña);
});

document.querySelector(".admin-panel__tabs").addEventListener("keydown", evento => {
    const indiceActual = pestañasAdmin.indexOf(evento.target);
    if (indiceActual < 0) return;
    let indiceSiguiente;
    if (evento.key === "ArrowRight") indiceSiguiente = (indiceActual + 1) % pestañasAdmin.length;
    else if (evento.key === "ArrowLeft") indiceSiguiente = (indiceActual - 1 + pestañasAdmin.length) % pestañasAdmin.length;
    else if (evento.key === "Home") indiceSiguiente = 0;
    else if (evento.key === "End") indiceSiguiente = pestañasAdmin.length - 1;
    else return;

    evento.preventDefault();
    pestañasAdmin[indiceSiguiente].focus();
    seleccionarPestañaAdmin(pestañasAdmin[indiceSiguiente]);
});

document.getElementById("formVideo").addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const titulo = datos.get("titulo").trim();
    const canal = datos.get("canal").trim();
    const categoria = datos.get("categoria");

    try {
        const url = obtenerUrlEmbed(datos.get("url").trim());
        const nuevoVideo = {
            categoria,
            id: crearIdVideo(),
            titulo,
            canal,
            fecha: "Agregado por ti",
            favorito: false,
            url,
            imagen: "./img/videos/Ellipse 11.png"
        };
        if (persistirYActualizar([...videosGlobal, nuevoVideo], categoriasGlobal)) {
            evento.currentTarget.reset();
            mostrarMensajeAdmin("", false);
            mostrarToastConfirmacion("Video guardado con éxito.");
        }
    } catch (error) {
        mostrarMensajeAdmin(error.message, true);
    }
});

document.getElementById("formEliminarVideo").addEventListener("submit", evento => {
    evento.preventDefault();
    const id = new FormData(evento.currentTarget).get("videoId");
    const video = videosGlobal.find(item => item.id === id);
    const categoriaId = document.getElementById("videoCategoriaEliminar").value;
    if (!video || video.categoria !== categoriaId) {
        mostrarMensajeAdmin("Selecciona un video de la categoría elegida.", true);
        return;
    }
    if (!window.confirm(`¿Eliminar “${video.titulo}” de la biblioteca?`)) return;

    const videosActualizados = videosGlobal.filter(item => item.id !== video.id);
    if (persistirYActualizar(videosActualizados, categoriasGlobal)) {
        evento.currentTarget.reset();
        mostrarMensajeAdmin("", false);
        mostrarToastConfirmacion("Video eliminado.");
    }
});

document.getElementById("videoCategoriaEliminar").addEventListener("change", actualizarSelectorVideosEliminar);

document.getElementById("formCategoria").addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const nombre = datos.get("nombre").trim();
    const id = crearIdCategoria(nombre);

    if (!id) {
        mostrarMensajeAdmin("Escribe un nombre de categoría válido.", true);
        return;
    }
    if (categoriasGlobal.some(categoria => categoria.id === id || normalizarNombre(categoria.nombre) === normalizarNombre(nombre))) {
        mostrarMensajeAdmin("Ya existe una categoría con ese nombre.", true);
        return;
    }
    if (persistirYActualizar(videosGlobal, [...categoriasGlobal, { id, nombre }])) {
        evento.currentTarget.reset();
        mostrarMensajeAdmin(`Categoría “${nombre}” creada.`);
    }
});

document.getElementById("formEliminarCategoria").addEventListener("submit", evento => {
    evento.preventDefault();
    const id = new FormData(evento.currentTarget).get("categoria");
    if (videosGlobal.some(video => video.categoria === id)) {
        mostrarMensajeAdmin("No se puede quitar una categoría que todavía tiene videos.", true);
        return;
    }
    const categoria = categoriasGlobal.find(item => item.id === id);
    if (!categoria) return;
    const nuevasCategorias = categoriasGlobal.filter(item => item.id !== id);
    if (persistirYActualizar(videosGlobal, nuevasCategorias)) {
        if (categoriaActiva === id) categoriaActiva = "todo";
        renderizarCategorias();
        renderizarVideos();
        mostrarMensajeAdmin(`Categoría “${categoria.nombre}” quitada.`);
    }
});

contenedor.addEventListener("click", evento => {
    const boton = evento.target.closest("[data-favorito-video]");
    if (!boton) return;

    const video = videosGlobal.find(item => item.id === boton.dataset.videoId);
    if (!video) return;

    const videosActualizados = videosGlobal.map(item => (
        item.id === video.id ? { ...item, favorito: !item.favorito } : item
    ));
    if (persistirYActualizar(videosActualizados, categoriasGlobal)) {
        mostrarMensajeAdmin("", false);
        mostrarToastConfirmacion(video.favorito ? "Video quitado de Favoritos." : "Video agregado a Favoritos.");
    }
});

inicializarTema();
iniciar();
