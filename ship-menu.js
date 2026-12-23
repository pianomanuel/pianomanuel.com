/* ship-menu.js — one shared ship menu, Eve lead. Dec 23 2026.
   Public-clean links only. Listen is a gated door link, never content.
   No prefetch, no private titles, no system voice. */
(function(){
"use strict";
var ITEMS=[
 ["Eve — lead AI, Talk / Ask","deck1.html?opening=1#start","Eve"],
 ["Bridge — 3D room","bridge.html",""],
 ["Ship Map — everything clickable","sites/ship-map/",""],
 ["Zen Bridge — 68s fly-in","sites/zen-bridge/",""],
 ["All decks — Navigation","nav.html",""],
 ["Locations — smart links","locations.html",""],
 ["Crew book and video","crew-operations.html",""],
 ["Merry Christmas — Bridge greeting and recording","christmas.html",""],
 ["Email and personalized groups","groups.html",""],
 ["Card Factory — instant personalized site","sites/card-factory/",""],
 ["Crew org chart","sites/crew-org/",""],
 ["Ani Live — Comms #3, Grok","sites/ani-live/",""],
 ["Eve + Ani — Bridge toggle","sites/crew-toggle/",""],
 ["Sites — subfolder registry","sites/",""],
 ["Ship Hub — D1 first, hybrid offline","sites/hub/",""],
 ["500 Agents — pooled definitions","sites/agents/",""],
 ["Mind Map — whole ship","sites/mind-map/",""],
 ["Commands Wiki — Dec 16-23","sites/commands-wiki/",""],
 ["Master Template — new micro-site","sites/template/",""],
 ["Ship's Log","sites/ships-log/",""],
 ["Sandbox — Hybrid Engine Test","sites/sandbox/",""],
 ["Demo — Prod, Dev, Subfolder","sites/demo/",""],
 ["Connectors — Ship Actions","sites/connectors/",""],
 ["Merry Christmas Video — 5 Minutes","sites/christmas-video-5min/",""],
 ["Ship Wiki","sites/wiki/",""],
 ["Owner's Manual","sites/owners-manual/",""],
 ["Music Room","sites/music-room/",""],
 ["Brain — D1 memory graph","sites/brain/",""],
 ["Acknowledgement and Legal","sites/legal/",""],
 ["Board / Sign in — standard login","sites/login/",""],
 ["Listen — gated door, 18+ passcode","listen-room.html","gated"]
];
var BASE=(function(){var s=document.currentScript&&document.currentScript.src||"";var i=s.indexOf("ship-menu.js");return i>=0?s.slice(0,i):"";})();
function render(el){
 var where=el.getAttribute("data-ship-menu")||"public";
 var nav=document.createElement("nav");
 nav.setAttribute("aria-label","Ship menu — Eve lead");
 nav.style.cssText="border:1px solid #ffb612;border-radius:18px;padding:14px;margin:14px 0;background:rgba(16,24,32,.96)";
 var h=document.createElement("h2");h.textContent="Ship menu — Eve, lead AI person";
 h.style.cssText="color:#ffb612;margin:0 0 6px;font-size:21px";nav.appendChild(h);
 var p=document.createElement("p");
 p.textContent=where==="listen"
  ?"You are inside the gated Listen room, Robert. Eve leads here too. Leaving for a public deck does not unlock anything private."
  :"Eve leads the ship, Robert. One menu on the Bridge, in the gated Listen room after unlock, and on every public deck it is attached to.";
 p.style.cssText="margin:0 0 10px;line-height:1.45";nav.appendChild(p);
 ITEMS.forEach(function(it){
  var a=document.createElement("a");a.href=BASE+it[1];a.textContent=it[0];
  a.style.cssText="display:flex;align-items:center;min-height:56px;padding:14px 16px;margin:8px 0;border:1px solid #ffb612;border-radius:14px;color:#ffb612;background:#101820;text-decoration:none;font-size:17px;font-weight:650;box-sizing:border-box";
  if(it[2]==="Eve"){a.style.background="#ffb612";a.style.color="#101820";}
  nav.appendChild(a);
 });
 el.appendChild(nav);
}
function init(){document.querySelectorAll("[data-ship-menu]").forEach(render);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register(BASE+"sw.js",{scope:BASE||"/"}).catch(function(){});});}
var _sb=document.createElement("script");_sb.src=BASE+"ship-button.js?v=20261223";document.head.appendChild(_sb);
var _eo=document.createElement("script");_eo.src=BASE+"eve-online.js?v=20261223";document.head.appendChild(_eo);
var _ct=document.createElement("script");_ct.src=BASE+"crew-toggle.js?v=20261223";document.head.appendChild(_ct);
window.ShipMenu={items:ITEMS.map(function(i){return{label:i[0],href:BASE+i[1]};})};
})();
