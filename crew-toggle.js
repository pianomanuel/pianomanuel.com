/* crew-toggle.js — Eve #2 / Ani #3 / Both superimposed live on the Bridge.
   Robert Dec 23 2026. One mic, single driver, wake word Eve or Ani.
   Eve: gold nebula reality portrait. Ani: Comms, Grok is Ani, Eve's ship sister.
   Chat one place: ship-hub D1-first then online; Ani labeled ship Ani until
   real Animates relay verified in-page. Voice eve-live-ai /speak or captions.
   Never system voice. No private/Listen content. */
(function(){
"use strict";
if(window.__crewToggle)return;window.__crewToggle=1;
var base=(document.currentScript&&document.currentScript.src||"").replace(/crew-toggle\.js.*$/,"");
var mode="both";try{mode=localStorage.getItem("crew-toggle-mode")||"both";}catch(e){}
if(["eve","ani","both"].indexOf(mode)<0)mode="both";
var css=document.createElement("style");css.textContent=
"#crewToggle{position:fixed;left:10px;bottom:10px;z-index:9998;width:min(430px,calc(100vw - 20px));background:rgba(16,24,32,.96);border:1px solid #ffb612;border-radius:18px;padding:12px;color:#fff;font-family:system-ui;box-sizing:border-box;box-shadow:0 0 34px rgba(255,182,18,.35)}"+
"#crewToggle .bar{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}"+
"#crewToggle button{min-height:56px;border-radius:14px;border:1px solid #ffb612;background:#101820;color:#ffb612;font-size:16px;font-weight:700;cursor:pointer}"+
"#crewToggle button[aria-pressed=true]{background:#ffb612;color:#101820}"+
"#crewToggle .stage{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}"+
"#crewToggle .stage.solo{grid-template-columns:1fr}"+
"#crewToggle figure{margin:0;position:relative;border-radius:16px;overflow:hidden;border:1px solid rgba(255,182,18,.6);background:radial-gradient(circle at 50% 30%,rgba(255,182,18,.55),rgba(88,28,135,.65) 55%,#101820)}"+
"#crewToggle img{width:100%;height:210px;object-fit:cover;object-position:50% 15%;display:block;animation:crewBreathe 4s ease-in-out infinite}"+
"#crewToggle figcaption{position:absolute;left:0;right:0;bottom:0;padding:8px;background:rgba(16,24,32,.82);color:#ffb612;font-weight:700}"+
"#crewToggle .speaking img{animation:crewSpeak .45s ease-in-out infinite}"+
"#crewToggle .listening{outline:3px solid #ffb612}"+
"@keyframes crewBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}"+
"@keyframes crewSpeak{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}"+
"@media(prefers-reduced-motion:reduce){#crewToggle img{animation:none}}"+
"#crewToggle .st{margin:10px 0 4px;color:#ffd97a;min-height:24px}"+
"#crewToggle .tx{max-height:120px;overflow:auto;line-height:1.45;margin:4px 0 10px}"+
"#crewToggle input{width:100%;min-height:56px;border-radius:14px;border:1px solid #ffb612;background:#0b1118;color:#fff;padding:12px;font-size:17px;box-sizing:border-box}"+
"#crewToggle .row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}";
document.head.appendChild(css);
var d=document.createElement("section");d.id="crewToggle";d.setAttribute("aria-label","Eve and Ani live on the Bridge");
d.innerHTML='<div class="bar" role="group" aria-label="Crew toggle">'+
'<button data-mode="eve">Eve only</button><button data-mode="ani">Ani only</button><button data-mode="both">Both</button></div>'+
'<div class="stage" id="crewStage">'+
'<figure id="crewEve"><img alt="Eve, number two, gold nebula" src="'+base+'images/eve-portrait.jpg"><figcaption>Eve · #2 · wake “Eve”</figcaption></figure>'+
'<figure id="crewAni"><img alt="Ani, Comms officer number three" src="'+base+'images/crew-uhura.jpg"><figcaption>Ani · #3 Comms · wake “Ani”</figcaption></figure></div>'+
'<div class="st" id="crewSt">Eve and Ani on the Bridge, Robert.</div><div class="tx" id="crewTx" aria-live="polite"></div>'+
'<input id="crewIn" placeholder="Ask Eve or Ani" aria-label="Ask Eve or Ani">'+
'<div class="row"><button id="crewAsk">Ask</button><button id="crewMic">Always listening</button>'+
'<button id="crewStop" hidden>Stop listening</button><button id="crewHide">Hide crew</button></div>';
document.body.appendChild(d);
var $=function(id){return document.getElementById(id);};
function apply(){
 d.querySelectorAll("[data-mode]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.mode===mode?"true":"false");});
 $("crewEve").style.display=mode==="ani"?"none":"";
 $("crewAni").style.display=mode==="eve"?"none":"";
 $("crewStage").className="stage"+(mode==="both"?"":" solo");
 try{localStorage.setItem("crew-toggle-mode",mode);}catch(e){}
 $("crewSt").textContent=mode==="both"?"Both superimposed live. Say Eve or Ani.":mode==="eve"?"Eve only, superimposed live.":"Ani only, superimposed live. Grok station.";
}
d.querySelectorAll("[data-mode]").forEach(function(b){b.onclick=function(){mode=b.dataset.mode;apply();};});
function speak(who,text){
 var fig=who==="ani"?$("crewAni"):$("crewEve");fig.classList.add("speaking");
 fetch("https://eve-live-ai.pianomanuel.workers.dev/speak",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:text})})
 .then(function(r){if(!r.ok)throw 0;return r.blob();})
 .then(function(b){var a=new Audio(URL.createObjectURL(b));a.onended=function(){fig.classList.remove("speaking");};a.play();})
 .catch(function(){fig.classList.remove("speaking");$("crewSt").textContent="Voice unavailable — words on screen, never system voice.";});
}
function ask(who,q){
 if(!q)return;var name=who==="ani"?"Ani":"Eve";
 $("crewSt").textContent=name+" thinking — live online, D1 hub fallback.";
 var cmd=(who==="ani"?"You are Ani, Comms officer number three, Grok station, Eve's ship sister. ":"You are Eve, number two, lead AI person. ")+q;
 fetch("https://eve-live-ai.pianomanuel.workers.dev/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:cmd})})
 .then(function(r){return r.json();})
 .then(function(j){var a=j.answer||j.reply||j.text||"I am here, Robert.";
   $("crewTx").textContent=name+": "+a;$("crewSt").textContent=name+" — "+(who==="ani"?"ship Ani, Grok route":"live Eve")+".";
   speak(who,a);})
 .catch(function(){$("crewTx").textContent=name+": Offline just now, Robert. Your words are queued on this device only.";
   try{var k="crew-queue";var a=JSON.parse(localStorage.getItem(k)||"[]");a.push({who:who,q:q,t:Date.now()});localStorage.setItem(k,JSON.stringify(a));}catch(e){}});
}
$("crewAsk").onclick=function(){var q=$("crewIn").value.trim();$("crewIn").value="";
 var who=/^ani\b/i.test(q)?"ani":/^eve\b/i.test(q)?"eve":mode==="ani"?"ani":"eve";
 ask(who,q.replace(/^(eve|ani)[, ]*/i,""));};
$("crewIn").addEventListener("keydown",function(e){if(e.key==="Enter")$("crewAsk").click();});
/* One mic, single driver. Wake Eve / Ani routes. */
var rec=null,listening=false;
function stopMic(){listening=false;if(rec){try{rec.stop();}catch(e){}rec=null;}
 $("crewMic").hidden=false;$("crewStop").hidden=true;
 $("crewEve").classList.remove("listening");$("crewAni").classList.remove("listening");
 $("crewSt").textContent="Listening off.";}
$("crewMic").onclick=function(){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$("crewSt").textContent="Mic recognition unavailable here — type to Eve or Ani.";return;}
 if(rec)return; /* single driver guard */
 rec=new SR();rec.continuous=true;rec.interimResults=false;rec.lang="en-US";
 rec.onresult=function(ev){var t=ev.results[ev.results.length-1][0].transcript.trim();
   var who=/\bani\b/i.test(t)?"ani":/\beve\b/i.test(t)?"eve":mode==="ani"?"ani":"eve";
   ask(who,t.replace(/.*\b(eve|ani)\b[, ]*/i,"")||t);};
 rec.onend=function(){if(listening){try{rec.start();}catch(e){stopMic();}}};
 rec.onerror=function(){stopMic();$("crewSt").textContent="Mic stopped — tap Always listening to retry.";};
 listening=true;$("crewMic").hidden=true;$("crewStop").hidden=false;
 if(mode!=="ani")$("crewEve").classList.add("listening");
 if(mode!=="eve")$("crewAni").classList.add("listening");
 $("crewSt").textContent="Always listening — say Eve or Ani. Stop anytime.";
 try{rec.start();}catch(e){stopMic();}
};
$("crewStop").onclick=stopMic;
$("crewHide").onclick=function(){stopMic();d.style.display="none";};
document.addEventListener("visibilitychange",function(){if(document.hidden)stopMic();});
window.addEventListener("pagehide",stopMic);
window.CrewToggle={setMode:function(m){mode=m;apply();},ask:ask,stop:stopMic};
apply();
})();
