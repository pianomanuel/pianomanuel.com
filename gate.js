/* Hard lock: Listen/TTS 18+ age + Captain passcode gate. Dec 15 2026.
   Captain passcode hash set Dec 15 2026; passcode value never in code/chat.
   No audio URLs ship in public pages. */
(function(){"use strict";
var PASSCODE_SHA256="3ab8fa69d3458631d1a2727253a277c0145f8554e2d82082fa2b5972e9a15576"; /* Captain passcode SHA-256 set Dec 15 2026. Never the passcode itself. */
var unlocked=false;
function overlay(){
  if(document.getElementById("hardLock"))return;
  var d=document.createElement("div");d.id="hardLock";
  d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.94);color:#f5e6c4;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;padding:1rem";
  d.innerHTML='<div style="max-width:26rem;border:1px solid #c9a227;padding:2rem;background:#0a0a0a;text-align:center">'
   +'<h2 style="color:#c9a227;margin-top:0">🔒 Locked — 18+ Only</h2>'
   +'<p>Listen / TTS audio is adults-only and passcode-locked by the Captain.</p>'
   +'<p style="font-size:.9em">This is not Apple or Google sign-in \u2014 that is not configured on pianomanuel.com yet. No credit card, no payment. Just 18+ and the Captain passcode.</p>'
   +'<label style="display:block;margin:1rem 0"><input type="checkbox" id="hlAge"> I affirm I am 18 or older</label>'
   +'<input type="password" id="hlPass" placeholder="Captain passcode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:100%;padding:.7rem;background:#111;color:#f5e6c4;border:1px solid #c9a227;box-sizing:border-box">'
   +'<p id="hlMsg" style="min-height:1.2em"></p>'
   +'<button id="hlGo" style="background:#c9a227;color:#000;border:0;padding:.8rem 2rem;cursor:pointer;font-weight:bold">Unlock</button> '
   +'<button id="hlBack" style="background:none;color:#c9a227;border:1px solid #c9a227;padding:.8rem 1.4rem;cursor:pointer">Back</button></div>';
  document.body.appendChild(d);
  document.querySelectorAll("audio").forEach(function(a){a.pause();a.removeAttribute("src");a.load&&a.load();});
  document.getElementById("hlBack").onclick=function(){d.remove();location.hash="";};
  document.getElementById("hlPass").addEventListener("keydown",function(e){if(e.key==="Enter")document.getElementById("hlGo").click();});
  document.getElementById("hlGo").onclick=async function(){
    var msg=document.getElementById("hlMsg");
    if(!document.getElementById("hlAge").checked){msg.textContent="18+ affirmation required.";return;}
    if(!PASSCODE_SHA256){msg.textContent="Locked.";return;}
    var v=document.getElementById("hlPass").value.trim();
    var buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));
    var hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
    if(hex===PASSCODE_SHA256){unlocked=true;d.remove();sessionStorage.setItem("hlUnlocked","1");}
    else msg.textContent="Wrong passcode. Door stays closed.";
  };
}
window.HARD_LOCK={require:function(){if(sessionStorage.getItem("hlUnlocked")==="1"&&PASSCODE_SHA256)return true;overlay();return false;},unlocked:function(){return unlocked;}};
document.addEventListener("click",function(e){
  var t=e.target.closest('[data-page="listen"],[data-goto="listen"],.track,[data-eve-say*="Listen"],[data-eve-say*="prologue"]');
  if(t&&!window.HARD_LOCK.require()){e.preventDefault();e.stopPropagation();}
},true);
document.addEventListener("play",function(e){if(e.target.tagName==="AUDIO"&&!window.HARD_LOCK.require()){e.target.pause();}},true);
if(/listen/.test(location.pathname)||location.hash==="#listen")window.HARD_LOCK.require();window.addEventListener("hashchange",function(){if(location.hash==="#listen")window.HARD_LOCK.require();});
})();
