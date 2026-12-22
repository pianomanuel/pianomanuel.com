/* Audio backout — dev test Dec 22 2026.
   Before Eve speaks / new track: snapshot prior audio state.
   Backout: stop Eve + all audio, restore prior track/time/state.
   Eve voice only, never competing audio. Private gated preserved:
   this never unlocks or loads gated audio. */
(function(){"use strict";
var prior=null;
function audios(){return Array.prototype.slice.call(document.querySelectorAll("audio"));}
function snapshot(){prior=audios().map(function(a){return{el:a,src:a.currentSrc||a.src,time:a.currentTime||0,playing:!a.paused,rate:a.playbackRate};});return prior;}
function stopAll(){audios().forEach(function(a){try{a.pause();}catch(e){}});
 if(window.speechSynthesis)try{speechSynthesis.cancel();}catch(e){}
 if(window.EveVoice&&EveVoice.stop)try{EveVoice.stop();}catch(e){}}
function backout(){stopAll();if(!prior)return false;
 prior.forEach(function(p){try{if(p.src&&(p.el.currentSrc||p.el.src)!==p.src)p.el.src=p.src;
  p.el.currentTime=p.time;p.el.playbackRate=p.rate;
  if(p.playing){var r=p.el.play();if(r&&r.catch)r.catch(function(){});}}catch(e){}});
 return true;}
function init(){if(document.getElementById("shipAudioBackout"))return;
 var b=document.createElement("button");b.id="shipAudioBackout";b.type="button";
 b.textContent="Back out audio";b.setAttribute("aria-label","Stop audio and restore prior track");
 b.style.cssText="position:fixed;left:16px;bottom:16px;z-index:9001;min-height:56px;padding:14px 18px;border-radius:999px;border:1px solid #d4af37;background:#0a0a0fee;color:#ffd966;font-family:Georgia,serif;cursor:pointer";
 b.addEventListener("click",backout);document.body.appendChild(b);
 /* Snapshot whenever any track starts, so backout has a prior state. */
 document.addEventListener("play",function(e){if(e.target&&e.target.tagName==="AUDIO")snapshot();},true);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.ShipAudioBackout={snapshot:snapshot,stopAll:stopAll,backout:backout,
 beforeEve:function(){snapshot();audios().forEach(function(a){a.pause();});}};
})();
