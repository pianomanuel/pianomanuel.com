/* Hard lock: Listen/TTS 18+ age + Captain passcode gate. Dec 15 2026.
   Captain passcode hash set Dec 15 2026; passcode value never in code/chat.
   No audio URLs ship in public pages. */
(function(){"use strict";
var PASSCODE_SHA256="3ab8fa69d3458631d1a2727253a277c0145f8554e2d82082fa2b5972e9a15576"; /* Captain passcode SHA-256 set Dec 15 2026. Never the passcode itself. */
var unlocked=false;var pendingEl=null;
/* Track files ship encoded, never plaintext: no audio URL or filename
   appears in public source. Decoded only after 18+ + passcode unlock.
   This is obfuscation, not encryption — direct-URL residual risk on
   record stands until an edge lock exists. Dec 16 2026 audio fix. */
var ENC_HOST="PScnXT1zYmY1L0kvOnwpRAYPGwg0PSZIImcuJjl1";
var ENC_TRACKS=["ZWJ+Gn0tKHhhPxxwbTBvSAQAEQQ2ZGRMLHAvZzkqHg==", "ZWF+GC8oe3FjPxolM2ppH19ZFVRiZGsVd3l9ZzkqHg==", "ZWB+Gn5wKXpjPB5/NzM8GQZSTVE0MjdIe355ZzkqHg==", "ZWd+GH4teS1tbB9/NmVuFF9SEV1ta2oae3F7ZzkqHg==", "ZWZ+SC1+fXg2aUt+Y2c6FQRXQ1I3MWcddit1ZzkqHg==", "ZWV+GHh7Ln1gbhgjZzFhTgYAQlNjN2NOe359ZzkqHg==", "ZWR+S3Z7eHpmbR12NGBsHFcCRVFkY2oef3B/ZzkqHg==", "ZWt+Ty9weyhnOxogMTZvHgEER1NhYGtLLXAuZzkqHg==", "ZWp+FXh+f3FtaE5+YGFpHlRQRldlYmMZfH50ZzkqHg==", "ZGN+SSwqeHhiPh1yMTFsSQRYRlI0Z2pLeHl8ZzkqHg==", "ZGJ+FC9/LHg3PBxwZ2JvGANVFVBtMWpLe311ZzkqHg==", "ZGF+G3wvKy03OxtzZzRuSQFZR1NgamIfe3svZzkqHg==", "ZGB+GShxK3Fkb0siYWc7SQNQEVViN2dLeigrZzkqHg==", "ZGd+T398f3xmaUwkZjQ/SVcFFQEwN2dJKi8oZzkqHg==", "ZGZ+Tit8L3g1O0wgNmE7TAZSQVFsYGVJeCgrZzkqHg=="];
function dec(s){var k="USS-NIMITZ-FURY-gate";var b=atob(s);var o="";for(var i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^k.charCodeAt(i%k.length));return o;}
var REMEMBER_MS=30*24*60*60*1000; /* Remember this device 30 days after passcode unlock. Dec 22 2026 Captain pick: keep passcode, remember device. Only an expiry timestamp is stored, never the passcode. */
function lockedAt(){try{return parseInt(localStorage.getItem("hlLockedAt")||"0",10)||0;}catch(e){return 0;}}
function remembered(){try{var until=parseInt(localStorage.getItem("hlUnlockedUntil")||"0",10);if(until>Date.now()&&lockedAt()<until-REMEMBER_MS+1000)return true;if(until&&until<=Date.now())localStorage.removeItem("hlUnlockedUntil");}catch(e){}return false;}
var unlockedAt=0;
function isUnlocked(){if(!PASSCODE_SHA256)return false;var la=lockedAt();if(unlocked&&unlockedAt>la)return true;if(remembered())return true;try{var sess=parseInt(sessionStorage.getItem("hlUnlocked")||"0",10)||0;return sess===1?!la:sess>la;}catch(e){return false;}}
/* Lock in one tab locks every tab: hlLockedAt storage event + BroadcastChannel, Dec 25 2026. */
var hlChannel=null;try{if("BroadcastChannel" in window)hlChannel=new BroadcastChannel("hardlock");}catch(e){}
function applyLock(broadcast){unlocked=false;unlockedAt=0;try{sessionStorage.removeItem("hlUnlocked");}catch(e){}try{document.querySelectorAll("audio,video").forEach(function(a){a.pause();});}catch(e){}if(broadcast){try{localStorage.setItem("hlLockedAt",String(Date.now()));}catch(e){}try{if(hlChannel)hlChannel.postMessage("locked");}catch(e){}}document.dispatchEvent(new CustomEvent("hardlock-locked"));}
window.addEventListener("storage",function(e){if(e.key==="hlLockedAt"&&e.newValue)applyLock(false);});
if(hlChannel)hlChannel.onmessage=function(e){if(e.data==="locked")applyLock(false);};
document.addEventListener("visibilitychange",function(){if(!document.hidden&&unlocked&&lockedAt()>unlockedAt)applyLock(false);});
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
   +'<label style="display:block;margin:1rem 0"><input type="checkbox" id="hlRemember" checked> Remember this device for 30 days</label>'
   +'<input type="password" id="hlPass" placeholder="Captain passcode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:100%;padding:.7rem;background:#111;color:#f5e6c4;border:1px solid #c9a227;box-sizing:border-box">'
   +'<p id="hlMsg" style="min-height:1.2em"></p>'
   +'<button id="hlGo" style="background:#c9a227;color:#000;border:0;padding:.8rem 2rem;cursor:pointer;font-weight:bold">Unlock</button> '
   +'<button id="hlBack" style="background:none;color:#c9a227;border:1px solid #c9a227;padding:.8rem 1.4rem;cursor:pointer">Back</button></div>';
  document.body.appendChild(d);
  document.querySelectorAll("audio").forEach(function(a){a.pause();});
  document.getElementById("hlBack").onclick=function(){d.remove();location.hash="";};
  document.getElementById("hlPass").addEventListener("keydown",function(e){if(e.key==="Enter")document.getElementById("hlGo").click();});
  document.getElementById("hlGo").onclick=async function(){
    var msg=document.getElementById("hlMsg");
    if(!document.getElementById("hlAge").checked){msg.textContent="18+ affirmation required.";return;}
    if(!PASSCODE_SHA256){msg.textContent="Locked.";return;}
    var v=document.getElementById("hlPass").value.trim();
    var buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));
    var hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
    if(hex===PASSCODE_SHA256){var remember=document.getElementById("hlRemember").checked;unlocked=true;unlockedAt=Date.now();d.remove();sessionStorage.setItem("hlUnlocked",String(unlockedAt));try{if(remember)localStorage.setItem("hlUnlockedUntil",String(Date.now()+REMEMBER_MS));else localStorage.removeItem("hlUnlockedUntil");}catch(e){}document.dispatchEvent(new CustomEvent("hardlock-unlocked"));if(pendingEl){var p=pendingEl;pendingEl=null;p.click();}}
    else msg.textContent="Wrong passcode. Door stays closed.";
  };
}
window.HARD_LOCK={lock:function(){try{localStorage.removeItem("hlUnlockedUntil");}catch(e){}applyLock(true);},require:function(){if(isUnlocked()){unlocked=true;if(!unlockedAt)unlockedAt=Date.now();return true;}overlay();return false;},unlocked:isUnlocked,trackUrl:function(i){if(!isUnlocked()||!ENC_TRACKS[i])return "";return dec(ENC_HOST)+dec(ENC_TRACKS[i]);}};
document.addEventListener("click",function(e){
  var t=e.target.closest('[data-page="listen"],[data-goto="listen"],.track,#btnPlay,#btnNext,#btnPrev,[data-eve-say*="Listen"],[data-eve-say*="prologue"]');
  if(t&&!isUnlocked()){pendingEl=t;e.preventDefault();e.stopPropagation();window.HARD_LOCK.require();}
},true);
document.addEventListener("play",function(e){if(e.target.tagName==="AUDIO"&&!window.HARD_LOCK.require()){e.target.pause();}},true);
if(/listen/.test(location.pathname)||location.hash==="#listen")window.HARD_LOCK.require();window.addEventListener("hashchange",function(){if(location.hash==="#listen")window.HARD_LOCK.require();});
if(isUnlocked()){unlocked=true;unlockedAt=Date.now();document.dispatchEvent(new CustomEvent("hardlock-unlocked"));}
})();
