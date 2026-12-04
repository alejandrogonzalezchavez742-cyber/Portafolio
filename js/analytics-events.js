// Eventos de Google Analytics: contactos, copias y aperturas de demos.
function sendAnalyticsEvent(name, params) {
    if (typeof window.gtag === "function") {
        window.gtag("event", name, params);
    }
}

document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const copyButton = event.target.closest(".copy-button[data-copy]");
    if (copyButton) {
        sendAnalyticsEvent("copiar_contacto", {
            tipo: copyButton.dataset.copyLabel || "contacto",
            pagina: window.location.pathname,
        });
        return;
    }

    const link = event.target.closest("a[href]");
    if (!link) return;

    const href = link.getAttribute("href");
    const page = window.location.pathname;

    if (href.startsWith("https://wa.me/")) {
        sendAnalyticsEvent("contacto_whatsapp", { pagina: page });
    } else if (href.startsWith("mailto:")) {
        sendAnalyticsEvent("contacto_correo", { pagina: page });
    } else {
        const demo = href.match(/^proyectos\/([^/]+)\//i);
        if (demo) {
            sendAnalyticsEvent("abrir_demo", { demo: demo[1].toLowerCase(), pagina: page });
        }
    }
});
