const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const clearFilters = document.getElementById("clearFilters");
const categoryFilters = document.getElementById("categoryFilters");
const resultsGrid = document.getElementById("resultsGrid");
const resultSummary = document.getElementById("resultSummary");
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const emptyState = document.getElementById("emptyState");
const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");
const limitSelect = document.getElementById("limitSelect");
const resetEmpty = document.getElementById("resetEmpty");

const state = { search: "", categories: [], page: 1, limit: 9, totalPages: 1 };
let debounceTimer;
let activeController;

function debounce(callback, delay = 350) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(callback, delay);
}

async function loadCategories() {
  try {
    const response = await fetch("/api/categories");
    if (!response.ok) throw new Error("Could not load categories.");
    const data = await response.json();
    categoryFilters.innerHTML = "";
    data.categories.forEach(category => {
      const label = document.createElement("label");
      label.className = "category-option";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = category;
      checkbox.addEventListener("change", () => {
        state.categories = [...categoryFilters.querySelectorAll("input:checked")].map(input => input.value);
        state.page = 1;
        fetchResources();
      });
      label.append(checkbox, document.createTextNode(category));
      categoryFilters.appendChild(label);
    });
  } catch (error) {
    categoryFilters.textContent = error.message;
  }
}

function makeCard(item) {
  const article = document.createElement("article");
  article.className = "resource-card";

  const top = document.createElement("div");
  top.className = "card-top";
  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = item.category;
  const rating = document.createElement("span");
  rating.className = "rating";
  rating.textContent = `★ ${Number(item.rating).toFixed(1)}`;
  top.append(category, rating);

  const title = document.createElement("h3");
  title.textContent = item.title;

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const level = document.createElement("span");
  level.className = "meta-pill";
  level.textContent = item.level;
  const duration = document.createElement("span");
  duration.className = "meta-pill";
  duration.textContent = `${item.durationMinutes} min`;
  meta.append(level, duration);

  article.append(top, title, meta);
  return article;
}

async function fetchResources() {
  if (activeController) activeController.abort();
  activeController = new AbortController();

  loadingState.hidden = false;
  errorState.hidden = true;
  emptyState.hidden = true;
  resultsGrid.innerHTML = "";
  resultSummary.textContent = "Updating results…";
  clearSearch.hidden = !state.search;

  const params = new URLSearchParams({
    search: state.search,
    category: state.categories.join(","),
    page: String(state.page),
    limit: String(state.limit)
  });

  try {
    const response = await fetch(`/api/resources?${params.toString()}`, {
      signal: activeController.signal
    });
    if (!response.ok) throw new Error("The server could not return results.");
    const data = await response.json();

    state.page = data.pagination.page;
    state.totalPages = data.pagination.totalPages;
    data.results.forEach(item => resultsGrid.appendChild(makeCard(item)));

    resultSummary.textContent = `${data.pagination.total} resource${data.pagination.total === 1 ? "" : "s"} found`;
    pageInfo.textContent = `Page ${state.page} of ${state.totalPages}`;
    previousPage.disabled = !data.pagination.hasPrevious;
    nextPage.disabled = !data.pagination.hasNext;
    emptyState.hidden = data.results.length !== 0;
  } catch (error) {
    if (error.name !== "AbortError") {
      errorState.textContent = `${error.message} Check that the server is running, then refresh.`;
      errorState.hidden = false;
      resultSummary.textContent = "Unable to load resources";
      previousPage.disabled = true;
      nextPage.disabled = true;
    }
  } finally {
    loadingState.hidden = true;
  }
}

searchInput.addEventListener("input", () => {
  state.search = searchInput.value.trim();
  state.page = 1;
  clearSearch.hidden = !state.search;
  debounce(fetchResources, 350);
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  state.search = "";
  state.page = 1;
  clearSearch.hidden = true;
  fetchResources();
});

clearFilters.addEventListener("click", () => {
  categoryFilters.querySelectorAll("input").forEach(input => { input.checked = false; });
  state.categories = [];
  state.page = 1;
  fetchResources();
});

limitSelect.addEventListener("change", () => {
  state.limit = Number(limitSelect.value);
  state.page = 1;
  fetchResources();
});

previousPage.addEventListener("click", () => {
  if (state.page > 1) { state.page--; fetchResources(); }
});
nextPage.addEventListener("click", () => {
  if (state.page < state.totalPages) { state.page++; fetchResources(); }
});

function resetSearch() {
  searchInput.value = "";
  state.search = "";
  state.categories = [];
  state.page = 1;
  categoryFilters.querySelectorAll("input").forEach(input => { input.checked = false; });
  fetchResources();
}
resetEmpty.addEventListener("click", resetSearch);

loadCategories().then(fetchResources);
