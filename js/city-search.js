(() => {
  "use strict";

  function init(onSelect) {
    const form = document.querySelector("#city-form");
    const input = document.querySelector("#city-search");
    const list = document.querySelector("#city-suggestions");
    const view = window.WeatherView;
    let matches = [];
    let activeIndex = -1;
    let pending;
    let debounce;

    function updateOptions() {
      view.renderSuggestions(matches, activeIndex);
      input.setAttribute("aria-expanded", String(matches.length > 0));

      if (activeIndex < 0) {
        input.removeAttribute("aria-activedescendant");
        return;
      }

      const id = `city-option-${activeIndex}`;
      input.setAttribute("aria-activedescendant", id);
      document.getElementById(id)?.scrollIntoView({ block: "nearest" });
    }

    function close() {
      clearTimeout(debounce);
      pending?.abort();
      pending = undefined;
      matches = [];
      activeIndex = -1;
      updateOptions();
      view.setSearchStatus("");
    }

    function choose(place) {
      close();
      input.value = "";
      onSelect(place);
    }

    async function search(query, selectFirst = false) {
      close();
      const request = new AbortController();
      pending = request;
      view.setSearchStatus("Buscando ciudades…");

      try {
        const places = await window.WeatherApi.searchCities(query, { signal: request.signal });
        if (pending !== request) return;
        if (selectFirst && places.length === 1) {
          choose(places[0]);
          return;
        }

        matches = places;
        activeIndex = selectFirst && matches.length > 0 ? 0 : -1;
        if (selectFirst && matches.length > 0) input.focus();
        updateOptions();
        view.setSearchStatus(matches.length ? "" : "No encontramos ciudades con ese nombre.");
      } catch (error) {
        if (pending !== request || error.name === "AbortError") return;
        view.setSearchStatus("No pudimos buscar ciudades. Inténtalo de nuevo.", "error");
      } finally {
        if (pending === request) pending = undefined;
      }
    }

    function scheduleSearch() {
      close();
      const query = input.value.trim();
      if (query.length < 2) return;
      debounce = setTimeout(() => search(query), 320);
    }

    input.addEventListener("input", (event) => {
      if (!event.isComposing) scheduleSearch();
    });
    input.addEventListener("compositionend", scheduleSearch);

    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        if (!matches.length && !pending && document.querySelector("#search-status").hidden) return;
        event.preventDefault();
        close();
        return;
      }

      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (!step || !matches.length) return;
      event.preventDefault();
      activeIndex = activeIndex < 0 && step < 0
        ? matches.length - 1
        : (activeIndex + step + matches.length) % matches.length;
      updateOptions();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (activeIndex >= 0) {
        choose(matches[activeIndex]);
        return;
      }
      if (matches.length) {
        activeIndex = 0;
        input.focus();
        updateOptions();
        return;
      }

      const query = input.value.trim();
      if (query.length < 2) {
        input.focus();
        view.setSearchStatus("Escribe al menos dos caracteres.");
        return;
      }

      search(query, true);
    });

    list.addEventListener("mousedown", (event) => event.preventDefault());
    list.addEventListener("click", (event) => {
      const option = event.target.closest("[data-index]");
      if (option && matches[Number(option.dataset.index)]) {
        choose(matches[Number(option.dataset.index)]);
        input.focus();
      }
    });

    form.addEventListener("focusout", (event) => {
      if (!form.contains(event.relatedTarget)) close();
    });
    document.addEventListener("click", (event) => {
      if (!form.contains(event.target)) close();
    });
  }

  window.CitySearch = { init };
})();
