/* Ship nav + prefetch — dev test Dec 22 2026.
   Real links at top (not only buried deck-nav), prefetch decks on
   idle/hover/touch, lazy media. Private/Listen never prefetched. */
(function(){"use strict";
var DECKS=[["Bridge","bridge.html"],["Journey","journey.html"],["Talk to Eve","chat.html"],["Login","login.html"],["Mission","mission.html"],["Music","music-studio.html"],["Crew","crew.html"],["Opening","opening.html"],["All Previous","all-previous.html"]];
function prefetch(href){if(document.querySelector('link[rel="prefetch"][href="'+href+'"]'))return;var l=document.createElement("link");l.rel="prefetch";l.href=href;l.as="document";document.head.appendChild(l);}
function init(){
 if(document.getElementById("shipTopNav"))return;
 var nav=document.createElement("nav");nav.id="shipTopNav";nav.setAttribute("aria-label","Ship decks");
 nav.style.cssText="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;background:#0a0a0acc;border-bottom:1px solid #d4af3755;position:relative;z-index:50";
 DECKS.forEach(function(d){var a=document.createElement("a");a.href=d[1];a.textContent=d[0];
  a.style.cssText="color:#ffd966;border:1px solid #d4af37;border-radius:999px;padding:14px 18px;min-height:56px;display:inline-flex;align-items:center;text-decoration:none;font-family:Georgia,serif";
  ["mouseenter","touchstart","focus"].forEach(function(e){a.addEventListener(e,function(){prefetch(d[1]);},{passive:true,once:true});});
  nav.appendChild(a);});
 var listen=document.createElement("a");listen.href="index.html#listen";listen.textContent="Listen (gated)";
 listen.style.cssText="color:#0a0a0f;background:#d4af37;border-radius:999px;padding:14px 18px;min-height:56px;display:inline-flex;align-items:center;text-decoration:none;font-family:Georgia,serif;font-weight:700";
 nav.appendChild(listen);
 document.body.insertBefore(nav,document.body.firstChild);
 /* Idle prefetch key decks only, save-data respected. */
 var conn=navigator.connection;if(conn&&(conn.saveData||/2g/.test(conn.effectiveType||"")))return;
 var idle=window.requestIdleCallback||function(f){setTimeout(f,1200);};
 idle(function(){["bridge.html","journey.html","chat.html","login.html"].forEach(prefetch);});
 /* Lazy media below fold. */
 document.querySelectorAll("img:not([loading])").forEach(function(img,i){if(i>0){img.loading="lazy";img.decoding="async";}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.ShipNavPrefetch={prefetch:prefetch,decks:DECKS};
})();
