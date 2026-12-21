/* listen-fix.js v16.22.0 Dec20: Eve voice only priority, clickable TTS.
   Story controls were only at bottom of long text; gate overlay blocked.
   Adds sticky top bar: Unlock, Story 1, Other story, Stop. Voice-only:
   pauses track audio before Eve speaks, EveVoice is sole TTS route. */
(function(){"use strict";
function unlocked(){return window.HARD_LOCK&&HARD_LOCK.unlocked&&HARD_LOCK.unlocked();}
function stopAll(){if("speechSynthesis"in window)speechSynthesis.cancel();document.querySelectorAll("audio").forEach(function(a){a.pause();});}
window.EveVoiceOnly={stop:stopAll,speak:function(t,o){stopAll();if(window.EveVoice&&EveVoice.speak)return EveVoice.speak(t,o||{});}};
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest("#privateStory button,#privateLongStory button");
 if(b&&/read aloud/i.test(b.textContent)){document.querySelectorAll("audio").forEach(function(a){a.pause();});
  if(window.EveVoice&&EveVoice.pick)EveVoice.pick();}
},true);
function bar(){
 var page=document.getElementById("page-listen");if(!page||document.getElementById("ttsFixBar"))return;
 var d=document.createElement("div");d.id="ttsFixBar";
 d.style.cssText="position:sticky;top:0;z-index:9999;display:flex;flex-wrap:wrap;gap:10px;padding:12px;background:#0a0a0a;border:1px solid #c9a227;border-radius:12px;margin:12px 0";
 function btn(label,fn){var b=document.createElement("button");b.type="button";b.textContent=label;
  b.style.cssText="min-height:56px;min-width:120px;padding:14px 18px;font-size:1.05rem;cursor:pointer;pointer-events:auto;background:#c9a227;color:#000;border:0;border-radius:10px;font-weight:bold";
  b.addEventListener("click",fn);d.appendChild(b);return b;}
 btn("Unlock TTS Room",function(){if(unlocked()){var s=document.getElementById("privateStory");if(s)s.scrollIntoView({behavior:"smooth"});}else if(window.HARD_LOCK)HARD_LOCK.require();});
 btn("Story 1",function(){var s=document.getElementById("privateStory");if(s)s.scrollIntoView({behavior:"smooth"});});
 btn("Other story",function(){var s=document.getElementById("privateLongStory");if(s)s.scrollIntoView({behavior:"smooth"});});
 btn("Stop voice",stopAll);
 var note=document.createElement("p");note.textContent="Eve voice only. System voice priority: Eve.";
 note.style.cssText="width:100%;margin:0;color:#f5e6c4";d.appendChild(note);
 page.insertBefore(d,page.firstChild.nextSibling);
 document.querySelectorAll("#privateStory button,#privateLongStory button,#hardLock button").forEach(function(b){
  b.style.minHeight="56px";b.style.pointerEvents="auto";b.style.cursor="pointer";});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bar);else bar();
document.addEventListener("hardlock-unlocked",bar);
})();
