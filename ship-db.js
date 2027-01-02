/* ship-db.js — pointer-only reader for public files already in this repo.
   No writes, no new tables, no server store. */
(function () {
  "use strict";
  var cache = {};

  function loadIndex() {
    if (cache.index) return Promise.resolve(cache.index);
    return fetch("data/ship-db.json").then(function (r) {
      if (!r.ok) throw new Error("ship-db index missing");
      return r.json();
    }).then(function (idx) {
      cache.index = idx;
      return idx;
    });
  }

  function sourceById(idx, id) {
    var list = (idx && idx.sources) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function read(id) {
    if (cache[id]) return Promise.resolve(cache[id]);
    return loadIndex().then(function (idx) {
      var src = sourceById(idx, id);
      if (!src) throw new Error("unknown pointer: " + id);
      return fetch(src.path).then(function (r) {
        if (!r.ok) throw new Error("missing file: " + src.path);
        if (src.kind === "text") return r.text();
        if (src.kind === "bin") return r.arrayBuffer();
        return r.json();
      }).then(function (data) {
        cache[id] = data;
        return data;
      });
    });
  }

  function rooms() {
    return read("rooms");
  }

  window.ShipDB = {
    loadIndex: loadIndex,
    read: read,
    rooms: rooms
  };
})();
