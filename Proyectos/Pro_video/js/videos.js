window.mostrarVideos = function mostrarVideos(videos, contenedor) {
    contenedor.replaceChildren();
    if (!videos.length) {
        const estado = document.createElement("li");
        estado.className = "estado estado--vacio";
        const mensaje = document.createElement("p");
        mensaje.textContent = "No encontramos videos con ese filtro.";
        estado.appendChild(mensaje);
        contenedor.appendChild(estado);
        return;
    }

    videos.forEach(video => {
        const item = document.createElement("li");
        item.className = "videos__item";

        const articulo = document.createElement("article");
        const marco = document.createElement("div");
        marco.className = "video__marco";

        const iframe = document.createElement("iframe");
        const urlVideo = new URL(video.url);
        if (window.location.origin !== "null") {
            urlVideo.searchParams.set("origin", window.location.origin);
        }
        iframe.src = urlVideo.href;
        iframe.title = video.titulo;
        iframe.loading = "lazy";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.referrerPolicy = "origin";
        iframe.allowFullscreen = true;
        marco.appendChild(iframe);

        const favorito = document.createElement("button");
        favorito.type = "button";
        favorito.className = `video__favorito${video.favorito ? " activo" : ""}`;
        favorito.dataset.favoritoVideo = "";
        favorito.dataset.videoId = video.id;
        favorito.setAttribute("aria-label", `${video.favorito ? "Quitar" : "Agregar"} a Favoritos: ${video.titulo}`);
        favorito.setAttribute("aria-pressed", String(Boolean(video.favorito)));
        favorito.title = video.favorito ? "Quitar de Favoritos" : "Agregar a Favoritos";
        const iconoFavorito = document.createElement("i");
        iconoFavorito.classList.add(video.favorito ? "fa-solid" : "fa-regular", "fa-heart");
        iconoFavorito.setAttribute("aria-hidden", "true");
        favorito.appendChild(iconoFavorito);

        const descripcion = document.createElement("div");
        descripcion.className = "descripcion-video";
        const imagen = document.createElement("img");
        imagen.src = video.imagen;
        imagen.alt = "";
        imagen.loading = "lazy";
        imagen.addEventListener("error", () => imagen.remove());

        const detalles = document.createElement("div");
        detalles.className = "detalles__video";
        const titulo = document.createElement("h3");
        titulo.textContent = video.titulo;
        const canal = document.createElement("p");
        canal.textContent = video.canal;
        const fecha = document.createElement("p");
        fecha.textContent = video.fecha;
        detalles.append(titulo, canal, fecha);
        descripcion.append(imagen, detalles, favorito);
        articulo.append(marco, descripcion);
        item.appendChild(articulo);
        contenedor.appendChild(item);
    });
};
