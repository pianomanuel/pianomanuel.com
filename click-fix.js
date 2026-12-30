/* USS-NIMITZ-FURY click fix — Dec 30, 2026.
   Robert: "items in the UI don't actually do anything, you can't click on anything."
   Fixes: (1) stuck full-screen fly-in overlay blocking every tap,
   (2) card/tile/station divs that look tappable but only a small link inside works,
   (3) dead href="#" / empty links, (4) missing sites/site.js (100 pages load it).
   No private titles/media. Gate untouched: gated links still go to their door. */
(function(){
"use strict";
if(window.__shipClickFix)return;window.__shipClickFix=true;
function ready(fn){if(document.readyState!=="loading")fn();else document.addEventListener("DOMContentLoaded",fn);}
ready(function(){
  var style=document.createElement("style");
  style.textContent=
   "a,button,summary,[role=button]{pointer-events:auto!important;touch-action:manipulation;-webkit-tap-highlight-color:rgba(255,182,18,.35)}"+
   "a:active,button:active{opacity:.82}"+
   ".ship-clickable{cursor:pointer}"+
   ".ship-clickable:active{outline:2px solid #ffb612;outline-offset:-2px}"+
   "#flyin.gone{display:none!important}";
  document.head.appendChild(style);

  /* 1) Fly-in / opening overlays must never trap taps. */
  document.querySelectorAll("#flyin,.flyin,#opening,.opening-overlay").forEach(function(ov){
    function dismiss(){ov.classList.add("gone");ov.style.pointerEvents="none";ov.style.display="none";}
    ov.addEventListener("click",function(e){
      if(e.target.closest("a,button"))return; /* Skip/Replay keep working */
      dismiss();
    });
    setTimeout(dismiss,6500); /* hard cap even if page script errored */
  });

  /* 2) Dead links: point known doors right, neutralize the rest. */
  document.querySelectorAll("a[href]").forEach(function(a){
    var h=a.getAttribute("href")||"";
    if(/(^|\/)listen\.html($|[#?])/.test(h)){a.setAttribute("href",h.replace(/listen\.html/,"listen-room.html"));return;}
    if(h===""||h==="#"){
      if(a.id==="download")return; /* filled in by its page script */
      a.removeAttribute("href");a.setAttribute("role","button");a.tabIndex=0;
      a.addEventListener("click",function(e){e.preventDefault();});
    }
  });

  /* 3) Whole-card taps: card/tile/station/room divs containing a link. */
  var sel=".card,.tile,.station,.room,.deck-card,[data-href]";
  document.querySelectorAll(sel).forEach(function(card){
    if(card.tagName==="A"||card.tagName==="BUTTON")return;
    var target=card.getAttribute("data-href");
    var link=card.querySelector("a[href]");
    if(!target&&link)target=link.getAttribute("href");
    if(!target)return;
    card.classList.add("ship-clickable");
    if(!card.hasAttribute("tabindex"))card.tabIndex=0;
    if(!card.hasAttribute("role"))card.setAttribute("role","link");
    function go(e){
      if(e.target.closest("a,button,input,select,textarea,summary,label"))return;
      if(link&&(link.target==="_blank")){window.open(target,"_blank","noopener");return;}
      window.location.href=target;
    }
    card.addEventListener("click",go);
    card.addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){e.preventDefault();go(e);}
    });
  });
});
})();
