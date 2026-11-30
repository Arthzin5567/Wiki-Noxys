
const searchButton = document.querySelector<HTMLButtonElement>(
  "[data-search-toggle]",
);

const searchPanel = document.querySelector<HTMLElement>(
  "[data-mobile-search]",
);

if (searchButton && searchPanel) {
  const searchInput = searchPanel.querySelector<HTMLInputElement>(
    'input[type="search"]',
  );

  if (searchInput) {
    initializeMobileSearch(
      searchButton,
      searchPanel,
      searchInput,
    );
  }
}

function initializeMobileSearch(
  searchButton: HTMLButtonElement,
  searchPanel: HTMLElement,
  searchInput: HTMLInputElement,
) {
  function openSearch() {
    window.dispatchEvent(new Event("noxys:search-opening"));

    searchPanel.classList.add("is-open");
    searchPanel.inert = false;

    searchButton.setAttribute("aria-expanded", "true");
    searchButton.setAttribute("aria-label", "Fechar pesquisa");

    searchInput.focus();
  }

  function closeSearch(returnFocus = true) {
    searchPanel.classList.remove("is-open");
    searchPanel.inert = true;

    searchButton.setAttribute("aria-expanded", "false");
    searchButton.setAttribute("aria-label", "Abrir pesquisa");

    if (returnFocus) {
      searchButton.focus();
    }
  }

  function handleSidebarOpening() {
    closeSearch(false);
  }

  function handleKeydown(event: KeyboardEvent) {
    if (
      event.key === "Escape" &&
      searchButton.getAttribute("aria-expanded") === "true"
    ) {
      closeSearch();
    }
  }

  searchButton.addEventListener("click", () => {
    const isOpen =
      searchButton.getAttribute("aria-expanded") === "true";

    if (isOpen) {
      closeSearch();
    } else {
      openSearch();
    }
  });

  window.addEventListener(
    "noxys:sidebar-opening",
    handleSidebarOpening,
  );

  document.addEventListener("keydown", handleKeydown);

  window.matchMedia("(min-width: 769px)").addEventListener(
    "change",
    (event) => {
      if (event.matches) {
        closeSearch(false);
      }
    },
  );
}
