/* eve-overlay.js — overlay panel removed Dec 30 2026 (Robert: covers everything).
   Small icon only. Tap goes to Eve AI page. Panel in git history. */
(function(){
"use strict";
if(window.__eveOverlay)return;window.__eveOverlay=true;
var base=(document.currentScript&&document.currentScript.src||"").replace(/eve-overlay\.js.*$/,"");
var a=document.createElement("a");
a.href=base+"sites/eve-ai/";a.textContent="Eve";
a.setAttribute("aria-label","Eve");a.title="Eve";
a.style.cssText="position:fixed;right:14px;bottom:82px;z-index:19;width:52px;height:52px;border-radius:50%;border:2px solid #ffb612;background:rgba(16,24,32,.92);color:#ffb612;font:700 14px system-ui;display:flex;align-items:center;justify-content:center;text-decoration:none;box-shadow:0 4px 18px rgba(0,0,0,.5)";
a.id="shipEveIcon";document.body.appendChild(a);window.shipEveIconToggle=function(on){if(on===false){a.remove();window.__eveOverlay=false;}else if(!document.getElementById("shipEveIcon")){document.body.appendChild(a);window.__eveOverlay=true;}};
})();
