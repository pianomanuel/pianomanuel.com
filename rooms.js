/* rooms.js — data-driven room tree. New rooms are added in data/rooms.json. */
(function () {
  "use strict";

  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function roomById(cfg, id) {
    var rooms = (cfg && cfg.rooms) || [];
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].id === id) return rooms[i];
    }
    return null;
  }

  function helperBlock(cfg) {
    var h = (cfg && cfg.helper) || {};
    return '<aside class="helper" aria-label="Room helper">' +
      "<p><strong>" + esc(h.name || "Helper") + "</strong> — " + esc(h.role || "Room helper") + "</p>" +
      "<p>" + esc(h.greeting || "Hello. I will keep this simple.") + "</p>" +
      "<p>" + esc(h.bridgeHint || "Every room opens from the Bridge.") + "</p>" +
      "</aside>";
  }

  function treeHtml(cfg) {
    var rooms = (cfg && cfg.rooms) || [];
    var items = rooms.map(function (r) {
      var href = r.kind === "existing" || r.kind === "gated" || r.kind === "health" ? r.href : ("room.html?id=" + encodeURIComponent(r.id));
      return '<a class="room-link" href="' + esc(href) + '"><strong>' + esc(r.title) + "</strong><span>" + esc(r.lede) + "</span></a>";
    }).join("");
    return helperBlock(cfg) +
      "<h1>Rooms from the Bridge</h1>" +
      "<p>One list, from the room file. Add a room by editing that file.</p>" +
      '<div class="room-list">' + items + "</div>" +
      '<p class="room-actions"><a href="bridge.html">Back to the Bridge</a></p>';
  }

  function roomHtml(cfg, room) {
    var body = helperBlock(cfg) +
      "<h1>" + esc(room.title) + "</h1>" +
      "<p>" + esc(room.lede) + "</p>";
    if (room.kind === "serene") {
      body += '<div id="meadowHost"></div>';
    } else if (room.href) {
      body += '<p class="room-actions"><a href="' + esc(room.href) + '">Open ' + esc(room.title) + "</a></p>";
    }
    body += '<p class="room-actions"><a href="bridge.html">Back to the Bridge</a> <a href="room.html">All rooms</a></p>';
    return body;
  }

  function render() {
    var host = document.getElementById("roomRoot");
    if (!host || !window.ShipDB) return;
    window.ShipDB.rooms().then(function (cfg) {
      var params = new URLSearchParams(location.search);
      var id = params.get("id");
      if (!id) {
        host.innerHTML = treeHtml(cfg);
        return;
      }
      var room = roomById(cfg, id);
      if (!room) {
        host.innerHTML = helperBlock(cfg) + "<h1>Room not found</h1><p>That room is not in the list yet.</p>" +
          '<p class="room-actions"><a href="bridge.html">Back to the Bridge</a></p>';
        return;
      }
      if (room.kind === "existing" || room.kind === "gated" || room.kind === "health") {
        location.replace(room.href);
        return;
      }
      host.innerHTML = roomHtml(cfg, room);
      if (room.kind === "serene" && window.MeadowRoom) {
        window.MeadowRoom.mount(document.getElementById("meadowHost"), cfg.scenes);
        if (room.scene) window.MeadowRoom.setScene(room.scene);
      }
    }).catch(function () {
      host.innerHTML = "<h1>Rooms</h1><p>The room list could not load. Please return to the Bridge.</p>" +
        '<p><a href="bridge.html">Back to the Bridge</a></p>';
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
