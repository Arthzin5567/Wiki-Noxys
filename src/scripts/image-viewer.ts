
interface ImageItem {
    element: HTMLImageElement;
    src: string;
    alt: string;
    caption?: string;
}

export function initializeImageViewer() {
    const dialog = document.querySelector<HTMLDialogElement>(
        "[data-image-dialog]"
    );

    const article = document.querySelector<HTMLElement>("article");

    const infoboxImage = document.querySelector<HTMLImageElement>(
        "[data-infobox-image]"
    );

    if (!dialog || !article) return;

    // Elementos da janela
    const imageDisplay = dialog.querySelector<HTMLImageElement>(
        "[data-image-display]"
    );

    const captionDisplay = dialog.querySelector<HTMLElement>(
        "[data-image-caption]"
    );

    const closeButton = dialog.querySelector<HTMLButtonElement>(
        "[data-image-close]"
    );

    const previousButton = dialog.querySelector<HTMLButtonElement>(
        "[data-image-previous]"
    );

    const nextButton = dialog.querySelector<HTMLButtonElement>(
        "[data-image-next]"
    );

    const counterDisplay = dialog.querySelector<HTMLElement>(
        "[data-image-counter]"
    );

    if (
        !imageDisplay ||
        !captionDisplay ||
        !closeButton ||
        !counterDisplay ||
        !previousButton ||
        !nextButton
    ) {
        return;
    }

    // Referências garantidamente não nulas
    const dialogElement = dialog;
    const imageElement = imageDisplay;
    const captionElement = captionDisplay;
    const counterElement = counterDisplay;

    // Coleção compartilhada de imagens
    const images: ImageItem[] = [];

    // Adiciona a imagem da infobox primeiro
    if (infoboxImage) {
        images.push({
            element: infoboxImage,
            src: infoboxImage.src,
            alt: infoboxImage.alt,
        });
    }

    // Adiciona as imagens do artigo
    const articleImages = Array.from(
        article.querySelectorAll<HTMLImageElement>("img")
    );

    articleImages.forEach((image) => {
        const caption = image.title.trim();

        images.push({
            element: image,
            src: image.src,
            alt: image.alt,
            ...(caption ? { caption } : {}),
        });
    });

    if (images.length === 0) return;

    let currentIndex = 0;

    // Atualiza o conteúdo do visualizador
    function displayImage(index: number) {
        const image = images[index];

        if (!image) return;

        currentIndex = index;

        imageElement.src = image.src;
        imageElement.alt = image.alt;

        captionElement.textContent = image.caption ?? "";
        captionElement.hidden = !image.caption;

        counterElement.textContent =
            `${index + 1} / ${images.length}`;
    }

    // Abre a imagem selecionada
    function openImage(index: number) {
        displayImage(index);
        dialogElement.showModal();
    }

    // Torna as imagens interativas
    images.forEach((image, index) => {
        const element = image.element;

        element.setAttribute("role", "button");
        element.setAttribute("tabindex", "0");
        element.setAttribute("aria-haspopup", "dialog");
        element.setAttribute(
            "aria-label",
            `Ampliar imagem: ${image.alt || "imagem sem descrição"}`
        );

        element.addEventListener("click", () => {
            openImage(index);
        });

        element.addEventListener("keydown", (event: KeyboardEvent) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openImage(index);
            }
        });
    });

    // Seleção das variantes da infobox
    if (infoboxImage) {
        const infoboxImageItem = images.find(
            (image) => image.element === infoboxImage
        );

        const variantButtons = Array.from(
            document.querySelectorAll<HTMLButtonElement>(
                "[data-image-variant]"
            )
        );

        variantButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const src = button.dataset.src;
                const alt = button.dataset.alt;

                if (!src || !infoboxImageItem) return;

                // Atualiza a imagem da infobox
                infoboxImage.src = src;
                infoboxImage.alt = alt ?? "";

                // Atualiza a imagem correspondente na galeria
                infoboxImageItem.src = infoboxImage.src;
                infoboxImageItem.alt = infoboxImage.alt;

                // Atualiza o estado dos botões
                variantButtons.forEach((variantButton) => {
                    variantButton.setAttribute(
                        "aria-pressed",
                        String(variantButton === button)
                    );
                });
            });
        });
    }

    // Fecha o visualizador
    closeButton.addEventListener("click", () => {
        dialogElement.close();
    });

    // Exibe a imagem anterior
    previousButton.addEventListener("click", () => {
        const previousIndex =
            (currentIndex - 1 + images.length) % images.length;

        displayImage(previousIndex);
    });

    // Exibe a próxima imagem
    nextButton.addEventListener("click", () => {
        const nextIndex = (currentIndex + 1) % images.length;

        displayImage(nextIndex);
    });

    // Navegação pelo teclado
    dialogElement.addEventListener("keydown", (event: KeyboardEvent) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();

            const previousIndex =
                (currentIndex - 1 + images.length) % images.length;

            displayImage(previousIndex);
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();

            const nextIndex = (currentIndex + 1) % images.length;

            displayImage(nextIndex);
        }
    });
}
