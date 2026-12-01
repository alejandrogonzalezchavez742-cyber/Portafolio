window.obtenerVideos = async function obtenerVideos() {
    const rutaJson = new URL("../videos.json", document.currentScript.src).href;
    const respuesta = await fetch(rutaJson, { cache: "no-store" });
    if (!respuesta.ok) {
        throw new Error(`No se pudo cargar videos.json: ${respuesta.status}`);
    }
    return await respuesta.json();
};