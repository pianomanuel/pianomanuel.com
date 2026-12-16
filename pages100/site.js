// USS-NIMITZ-FURY public site — minimal, error-free by design.
// Search UI (Dec 16, 2026): injected into the header of every page that
// loads this file, and into any [data-site-search] placeholder (home page).
// Ranking/index live in search.js + search-index.json beside this file;
// both are lazy-loaded on first search use, so pages stay light.
(function () {
  "use strict";
  if (window.__pages100SearchUi) return;
  window.__pages100SearchUi = true;

  // Base URL of this script (…/pages100/), so search assets resolve the
  // same whether the page sits in pages/ or at the site root.
  var scriptUrl = (document.currentScript && document.currentScript.src) || "";
  var base = scriptUrl ? scriptUrl.replace(/[^/]*$/, "") : "../";
  var searchJsUrl = base + "search.js";
  var searchIndexUrl = base + "search-index.json";
  // Index entry urls are bare filenames relative to pages/.
  var pagesPrefix = /\/pages\/[^/]*$/.test(window.location.pathname) ? "" : "pages/";

  var searchLibPromise = null;
  function loadSearchLib() {
    if (window.Pages100Search) return Promise.resolve(window.Pages100Search);
    if (!searchLibPromise) {
      searchLibPromise = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = searchJsUrl;
        s.onload = function () {
          if (window.Pages100Search) resolve(window.Pages100Search);
          else reject(new Error("search library missing"));
        };
        s.onerror = function () {
          searchLibPromise = null; // allow a retry on the next attempt
          reject(new Error("search library failed to load"));
        };
        document.head.appendChild(s);
      });
    }
    return searchLibPromise;
  }

  var instanceCount = 0;

  function buildSearch(container, variant) {
    instanceCount += 1;
    var inputId = "site-search-input-" + instanceCount;

    var form = document.createElement("form");
    form.className = "site-search" + (variant ? " site-search--" + variant : "");
    form.setAttribute("role", "search");

    var label = document.createElement("label");
    label.className = "visually-hidden";
    label.setAttribute("for", inputId);
    label.textContent = "Search the ship";

    var input = document.createElement("input");
    input.id = inputId;
    input.type = "search";
    input.name = "q";
    input.placeholder = "Search 100 pages";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("enterkeyhint", "search");

    var button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Search";

    var status = document.createElement("p");
    status.className = "site-search-status";
    status.setAttribute("aria-live", "polite");

    var results = document.createElement("ul");
    results.className = "site-search-results";

    form.appendChild(label);
    form.appendChild(input);
    form.appendChild(button);
    container.appendChild(form);
    container.appendChild(status);
    container.appendChild(results);

    var sequence = 0;
    var timer = null;

    function clear() {
      sequence += 1;
      status.textContent = "";
      results.textContent = "";
    }

    function render(hits, query) {
      results.textContent = "";
      if (!hits.length) {
        status.textContent = "No results for \u201C" + query + "\u201D.";
        return;
      }
      status.textContent = hits.length + (hits.length === 1 ? " result" : " results");
      hits.forEach(function (hit) {
        if (!/^[a-z0-9-]+\.html$/.test(hit.url || "")) return;
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = pagesPrefix + hit.url;
        a.textContent = hit.title;
        var meta = document.createElement("span");
        meta.className = "site-search-section";
        meta.textContent = hit.section ? " · " + hit.section : "";
        var snippet = document.createElement("p");
        snippet.className = "site-search-snippet";
        snippet.textContent = hit.snippet || "";
        li.appendChild(a);
        li.appendChild(meta);
        li.appendChild(snippet);
        results.appendChild(li);
      });
    }

    function run() {
      var query = input.value.trim();
      if (query.length < 2) { clear(); return; }
      var mine = ++sequence;
      status.textContent = "Searching\u2026";
      loadSearchLib()
        .then(function (lib) { return lib.search(query, searchIndexUrl, 10); })
        .then(function (hits) {
          if (mine === sequence) render(hits, query);
        })
        .catch(function () {
          if (mine !== sequence) return;
          results.textContent = "";
          status.textContent = "Search is unavailable right now. Use the navigation above to browse.";
        });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      run();
    });
    input.addEventListener("input", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 180);
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { input.value = ""; clear(); }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var year = new Date().getFullYear();
    document.querySelectorAll("footer").forEach(function (f) {
      f.textContent += " · " + year;
    });

    // Prominent placeholder(s), e.g. the home page search section.
    document.querySelectorAll("[data-site-search]").forEach(function (el) {
      buildSearch(el, el.getAttribute("data-site-search") || "");
    });

    // Compact search in the shared header, so all 100 pages have it.
    var header = document.querySelector("header");
    if (header) {
      var slot = document.createElement("div");
      slot.className = "site-search-slot";
      header.appendChild(slot);
      buildSearch(slot, "header");
    }
  });
})();
