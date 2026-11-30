
const statusElement = document.querySelector<HTMLElement>(
  "#search-status",
);

const resultsElement = document.querySelector<HTMLElement>(
  "#search-results",
);

const query = new URLSearchParams(window.location.search)
  .get("q")
  ?.trim();

async function performSearch() {
  if (!statusElement || !resultsElement) return;

  if (!query) {
    statusElement.textContent = "Digite um termo para pesquisar.";
    return;
  }

  statusElement.textContent = "Pesquisando...";

  try {
    const pagefindPath = "/pagefind/pagefind.js";

    const pagefind = await import(
      /* @vite-ignore */ pagefindPath
    );

    const search = await pagefind.search(query);

    if (search.results.length === 0) {
      statusElement.textContent = "Nenhum resultado encontrado.";
      return;
    }

    statusElement.textContent =
      `${search.results.length} resultado(s) encontrado(s).`;

    for (const result of search.results) {
      const data = await result.data();

      const article = document.createElement("article");
      article.className = "search-result";

      const title = document.createElement("h2");
      title.className = "search-result-title";

      const link = document.createElement("a");
      link.href = data.url;
      link.textContent = data.meta.title ?? "Artigo sem título";

      const excerpt = document.createElement("p");
      excerpt.className = "search-result-excerpt";

      excerpt.innerHTML = data.excerpt;

      title.appendChild(link);
      article.append(title, excerpt);

      resultsElement.appendChild(article);
    }
  } catch (error) {
    console.error("Erro ao pesquisar:", error);
    statusElement.textContent =
      "Não foi possível realizar a pesquisa.";
  }
}

performSearch();
