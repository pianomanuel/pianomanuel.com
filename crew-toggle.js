/* crew-toggle.js — overlay removed Dec 30 2026 (Robert: covers everything, redundant).
   Small icon only, bottom-right. No panel, no mic, no auto-open.
   Tap goes to Eve AI page. Panel code remains in git history. */
(function(){
"use strict";
if(window.__crewToggle)return;window.__crewToggle=1;
var base=(document.currentScript&&document.currentScript.src||"").replace(/crew-toggle\.js.*$/,"");
var a=document.createElement("a");
a.href=base+"sites/eve-ai/";
a.textContent="E·A";
a.setAttribute("aria-label","Eve and Ani");
a.title="Eve and Ani";
a.style.cssText="position:fixed;right:14px;bottom:202px;z-index:19;width:52px;height:52px;border-radius:50%;border:2px solid #ffb612;background:rgba(16,24,32,.92);color:#ffb612;font:700 15px system-ui;display:flex;align-items:center;justify-content:center;text-decoration:none;box-shadow:0 4px 18px rgba(0,0,0,.5)";
a.id="shipCrewIcon";document.body.appendChild(a);window.shipCrewIconToggle=function(on){if(on===false){a.remove();window.__crewToggle=false;}else if(!document.getElementById("shipCrewIcon")){document.body.appendChild(a);window.__crewToggle=true;}};
})();
