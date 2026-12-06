// Aviso informativo sobre el uso de cookies de Google Analytics.
// No bloquea la navegación: se muestra hasta que el visitante lo cierra.
{
    const storageKey = "aviso-cookies-visto";

    const wasDismissed = () => {
        try {
            return localStorage.getItem(storageKey) === "1";
        } catch {
            return false;
        }
    };

    const rememberDismissal = () => {
        try {
            localStorage.setItem(storageKey, "1");
        } catch {
            // Si el almacenamiento no está disponible, el aviso solo se cierra en esta visita.
        }
    };

    if (!wasDismissed()) {
        const notice = document.createElement("section");
        notice.className = "cookie-notice";
        notice.setAttribute("aria-label", "Aviso de cookies");

        const text = document.createElement("p");
        text.append("Este sitio usa cookies de Google Analytics para obtener estadísticas de visitas. No se usan con fines publicitarios. ");

        const link = document.createElement("a");
        link.href = "aviso-privacidad.html#cookies";
        link.textContent = "Más información";
        text.append(link, ".");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "cookie-notice-close";
        button.textContent = "Entendido";
        button.addEventListener("click", () => {
            rememberDismissal();
            notice.remove();
        });

        notice.append(text, button);
        document.body.append(notice);
    }
}
