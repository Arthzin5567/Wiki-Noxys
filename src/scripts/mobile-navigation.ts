
const menuButton = document.querySelector<HTMLButtonElement>(
  "[data-menu-open]",
);

const closeButton = document.querySelector<HTMLButtonElement>(
  "[data-menu-close]",
);

const sidebar = document.querySelector<HTMLElement>(
  "#wiki-sidebar",
);

const overlay = document.querySelector<HTMLElement>(
  "[data-sidebar-overlay]",
);

// Só inicializamos o menu se todos os elementos existirem.
if (menuButton && closeButton && sidebar && overlay) {
  initializeMobileNavigation(
    menuButton,
    closeButton,
    sidebar,
    overlay,
  );
}

function initializeMobileNavigation(
  menuButton: HTMLButtonElement,
  closeButton: HTMLButtonElement,
  sidebar: HTMLElement,
  overlay: HTMLElement,
) {
  const mobileQuery = window.matchMedia("(max-width: 768px)");

  let isOpen = false;

  function openMenu() {
    if (!mobileQuery.matches || isOpen) return;

    window.dispatchEvent(new Event("noxys:sidebar-opening"));

    isOpen = true;

    sidebar.classList.add("is-open");
    overlay.classList.add("is-open");

    sidebar.inert = false;
    sidebar.setAttribute("aria-hidden", "false");
    sidebar.setAttribute("role", "dialog");
    sidebar.setAttribute("aria-modal", "true");

    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Fechar menu de navegação");

    document.body.style.overflow = "hidden";

    closeButton.focus();
  }

  function closeMenu(returnFocus = true) {
    if (!isOpen) return;

    isOpen = false;

    sidebar.classList.remove("is-open");
    overlay.classList.remove("is-open");

    sidebar.inert = true;
    sidebar.setAttribute("aria-hidden", "true");
    sidebar.removeAttribute("role");
    sidebar.removeAttribute("aria-modal");

    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu de navegação");

    document.body.style.overflow = "";

    if (returnFocus) {
      menuButton.focus();
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!isOpen) return;

    if (event.key === "Escape") {
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;

    const focusableElements = sidebar.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[
      focusableElements.length - 1
    ];

    if (!firstElement || !lastElement) return;

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === lastElement
    ) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  function handleViewportChange() {
    if (!mobileQuery.matches) {
      closeMenu(false);

      sidebar.inert = false;
      sidebar.removeAttribute("aria-hidden");
    } else if (!isOpen) {
      sidebar.inert = true;
      sidebar.setAttribute("aria-hidden", "true");
    }
  }

  menuButton.addEventListener("click", openMenu);

  closeButton.addEventListener("click", () => closeMenu());

  overlay.addEventListener("click", () => closeMenu());

  sidebar.addEventListener("click", (event) => {
    const target = event.target;

    if (target instanceof Element && target.closest("a")) {
      closeMenu(false);
    }
  });

  document.addEventListener("keydown", handleKeydown);

  mobileQuery.addEventListener("change", handleViewportChange);

  window.addEventListener("noxys:search-opening", () => {
    closeMenu(false);
  });

  // Define o estado inicial de acordo com a largura da tela.
  handleViewportChange();
}
