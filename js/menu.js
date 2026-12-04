// Menú desplegable del encabezado en pantallas pequeñas.
{
    const header = document.querySelector(".home-header");
    const toggle = header ? header.querySelector(".menu-toggle") : null;
    const links = header ? header.querySelector("#menu-principal") : null;

    if (header && toggle && links) {
        const setOpen = (open) => {
            header.classList.toggle("menu-abierto", open);
            toggle.setAttribute("aria-expanded", String(open));
            toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        };

        toggle.addEventListener("click", () => {
            setOpen(toggle.getAttribute("aria-expanded") !== "true");
        });

        links.addEventListener("click", (event) => {
            if (event.target.closest("a")) setOpen(false);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && header.classList.contains("menu-abierto")) {
                setOpen(false);
                toggle.focus();
            }
        });

        document.addEventListener("click", (event) => {
            if (!header.contains(event.target)) setOpen(false);
        });
    }
}
