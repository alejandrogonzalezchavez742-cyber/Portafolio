const dialog = document.querySelector("#project-lightbox");
const lightboxImage = dialog.querySelector("[data-lightbox-image]");
const lightboxFigure = dialog.querySelector(".project-lightbox__figure");
const lightboxViewport = dialog.querySelector(".project-lightbox__viewport");
const lightboxCaption = dialog.querySelector("[data-lightbox-caption]");
const lightboxCount = dialog.querySelector("[data-lightbox-count]");
const lightboxTotal = dialog.querySelector("[data-lightbox-total]");
const lightboxZoom = dialog.querySelector("[data-gallery-zoom]");
const galleryTriggers = Array.from(document.querySelectorAll("[data-gallery-group][data-gallery-index]"));
let slides = [];

let currentIndex = 0;

function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    const slide = slides[currentIndex];

    lightboxFigure.classList.remove("is-zoomed");
    lightboxViewport.scrollTop = 0;
    lightboxViewport.scrollLeft = 0;
    lightboxZoom.setAttribute("aria-pressed", "false");
    lightboxZoom.textContent = "Ver tamaño real";
    lightboxImage.src = slide.src;
    lightboxImage.alt = slide.alt;
    lightboxCaption.textContent = slide.caption;
    lightboxCount.textContent = String(currentIndex + 1);
    lightboxTotal.textContent = String(slides.length);
}

galleryTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
        const group = trigger.dataset.galleryGroup;
        slides = galleryTriggers
            .filter((item) => item.dataset.galleryGroup === group)
            .map((item) => {
                const image = item.querySelector("img");
                const caption = item.closest("figure").querySelector("figcaption");

                return {
                    index: Number(item.dataset.galleryIndex),
                    src: image.getAttribute("src"),
                    alt: image.alt,
                    caption: caption.textContent.trim(),
                };
            })
            .sort((first, second) => first.index - second.index);
        showSlide(Number(trigger.dataset.galleryIndex));
        dialog.showModal();
    });
});

dialog.querySelector("[data-gallery-previous]").addEventListener("click", () => {
    showSlide(currentIndex - 1);
});

dialog.querySelector("[data-gallery-next]").addEventListener("click", () => {
    showSlide(currentIndex + 1);
});

lightboxZoom.addEventListener("click", () => {
    const isZoomed = lightboxFigure.classList.toggle("is-zoomed");
    lightboxViewport.scrollTop = 0;
    lightboxViewport.scrollLeft = 0;
    lightboxZoom.setAttribute("aria-pressed", String(isZoomed));
    lightboxZoom.textContent = isZoomed ? "Ajustar a pantalla" : "Ver tamaño real";
});

dialog.querySelector(".project-lightbox__close").addEventListener("click", () => {
    dialog.close();
});

dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
        dialog.close();
    }
});

document.addEventListener("keydown", (event) => {
    if (!dialog.open) {
        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
    } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showSlide(currentIndex + 1);
    }
});
