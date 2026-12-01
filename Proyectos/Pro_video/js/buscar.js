window.inicializarBuscador = function inicializarBuscador(actualizarBusqueda) {
    const buscador = document.getElementById("buscar");
    buscador.addEventListener("input", () => actualizarBusqueda(buscador.value));
};