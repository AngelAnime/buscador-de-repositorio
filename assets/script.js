const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultsElement = document.querySelector("#results");
const resultsCount = document.querySelector("#results-count");

let activeRequest;

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();
  if (!query) {
    showMessage(
      "empty",
      "Digite algo para buscar",
      "Informe uma palavra-chave para encontrar repositórios."
    );
    searchInput.focus();
    return;
  }

  searchRepositories(query);
});

async function searchRepositories(query) {
  if (activeRequest) {
    activeRequest.abort();
  }

  const controller = new AbortController();
  activeRequest = controller;
  setLoading(true);
  resultsCount.hidden = true;
  resultsElement.innerHTML = `
    <div class="message-state loading-state" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <h3>Buscando repositórios...</h3>
    </div>
  `;

  const params = new URLSearchParams({
    q: query,
    sort: "stars",
    per_page: "10",
  });

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?${params.toString()}`,
      { signal: controller.signal }
    );

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error("O limite de buscas do GitHub foi atingido. Tente novamente em alguns minutos.");
      }

      throw new Error("Não foi possível concluir a busca. Tente novamente.");
    }

    const data = await response.json();
    if (!Array.isArray(data.items)) {
      throw new Error("A resposta do GitHub veio em um formato inesperado. Tente novamente.");
    }

    if (data.items.length === 0) {
      resultsCount.hidden = true;
      showMessage(
        "empty",
        "Nenhum repositório encontrado",
        `Não encontramos resultados para “${query}”. Tente outra palavra-chave.`
      );
      return;
    }

    resultsCount.textContent = `${data.items.length} ${data.items.length === 1 ? "resultado" : "resultados"}`;
    resultsCount.hidden = false;
    renderRepositories(data.items);
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    resultsCount.hidden = true;
    showMessage(
      "error",
      "Não conseguimos carregar os resultados",
      error instanceof Error
        ? error.message
        : "Ocorreu um erro inesperado. Tente novamente."
    );
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined;
      setLoading(false);
    }
  }
}

function renderRepositories(repositories) {
  const list = document.createElement("ul");
  list.className = "repository-list";

  repositories.forEach((repository) => {
    const item = document.createElement("li");
    item.className = "repository-item";

    const avatarLink = document.createElement("a");
    avatarLink.href = repository.html_url;
    avatarLink.target = "_blank";
    avatarLink.rel = "noopener noreferrer";
    avatarLink.setAttribute(
      "aria-label",
      `Abrir o repositório ${repository.owner.login} / ${repository.name}`
    );

    const avatar = document.createElement("img");
    avatar.className = "avatar";
    avatar.src = repository.owner.avatar_url;
    avatar.alt = `Avatar de ${repository.owner.login}`;
    avatar.loading = "lazy";
    avatarLink.append(avatar);

    const details = document.createElement("div");
    details.className = "repository-details";

    const link = document.createElement("a");
    link.className = "repository-title";
    link.href = repository.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `${repository.owner.login} / ${repository.name}`;

    const description = document.createElement("p");
    description.className = "repository-description";
    description.textContent = repository.description || "Este repositório não possui descrição.";

    const metadata = document.createElement("div");
    metadata.className = "repository-meta";

    if (repository.language) {
      const language = document.createElement("span");
      const languageDot = document.createElement("span");
      languageDot.className = "language-dot";
      languageDot.setAttribute("aria-hidden", "true");
      language.append(languageDot, document.createTextNode(repository.language));
      metadata.append(language);
    }

    const stars = document.createElement("span");
    const starIcon = document.createElement("span");
    starIcon.className = "star-icon";
    starIcon.setAttribute("aria-hidden", "true");
    starIcon.textContent = "★";
    stars.append(
      starIcon,
      document.createTextNode(formatStars(repository.stargazers_count))
    );
    metadata.append(stars);

    details.append(link, description, metadata);
    item.append(avatarLink, details);
    list.append(item);
  });

  resultsElement.replaceChildren(list);
}

function showMessage(type, title, description) {
  const state = document.createElement("div");
  state.className = "message-state";
  if (type === "error") {
    state.setAttribute("role", "alert");
  }

  const icon = document.createElement("span");
  icon.className = `state-icon state-icon-${type === "empty" ? "empty" : "error"}`;
  icon.setAttribute("aria-hidden", "true");

  const heading = document.createElement("h3");
  heading.textContent = title;

  const message = document.createElement("p");
  message.textContent = description;

  state.append(icon, heading, message);
  resultsElement.replaceChildren(state);
}

function setLoading(isLoading) {
  resultsElement.setAttribute("aria-busy", String(isLoading));
}

function formatStars(count) {
  return new Intl.NumberFormat("pt-BR", {
    notation: count >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(count);
}
