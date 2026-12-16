// USS-NIMITZ-FURY pages100 search — dev staging, not published (Dec 16, 2026).
// Loads search-index.json (built by build_search_index.py) and ranks entries
// by token hits: title x5, section/keywords x3, headings x2, body text x1.
// Usage: const hits = await Pages100Search.search("memory recall");
//        hits -> [{slug, title, section, url, score, snippet}]
(function (global) {
  "use strict";
  var cache = null;

  function load(indexUrl) {
    if (!cache) {
      cache = fetch(indexUrl || "../search-index.json")
        .then(function (r) {
          if (!r.ok) throw new Error("search index HTTP " + r.status);
          return r.json();
        })
        .then(function (data) { return data.entries || []; });
    }
    return cache;
  }

  function tokens(query) {
    return String(query || "").toLowerCase().split(/[^a-z0-9'-]+/)
      .filter(function (t) { return t.length > 1; });
  }

  function count(haystack, needle) {
    var n = 0, i = haystack.indexOf(needle);
    while (i !== -1) { n++; i = haystack.indexOf(needle, i + needle.length); }
    return n;
  }

  function snippet(text, toks) {
    var lower = text.toLowerCase(), at = -1;
    toks.forEach(function (t) {
      var i = lower.indexOf(t);
      if (i !== -1 && (at === -1 || i < at)) at = i;
    });
    if (at === -1) return text.slice(0, 140);
    var start = Math.max(0, at - 50);
    return (start ? "…" : "") + text.slice(start, at + 90) + "…";
  }

  function search(query, indexUrl, limit) {
    var toks = tokens(query);
    if (!toks.length) return Promise.resolve([]);
    return load(indexUrl).then(function (entries) {
      return entries.map(function (e) {
        var score = 0;
        toks.forEach(function (t) {
          score += 5 * count(e.title.toLowerCase(), t);
          score += 3 * count(e.section.toLowerCase(), t);
          score += 3 * (e.keywords.indexOf(t) !== -1 ? 1 : 0);
          score += 2 * count(e.headings.join(" ").toLowerCase(), t);
          score += count(e.text.toLowerCase(), t);
        });
        return { slug: e.slug, title: e.title, section: e.section,
                 url: e.url, score: score, snippet: snippet(e.text, toks) };
      }).filter(function (h) { return h.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, limit || 10);
    });
  }

  global.Pages100Search = { load: load, search: search };
})(typeof window !== "undefined" ? window : this);
