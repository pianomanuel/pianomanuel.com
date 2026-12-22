/* ship-button.js — normal button-push animation (Dec 22, 2026).
   Delegated: works for Eve-menu buttons added after load. Never blocks
   navigation, the gate, or clicks. Reduced-motion: no ripple/scale. */
(function(){
  "use strict";
  var SEL='button,.btn,a.btn,[role="button"],input[type="button"],input[type="submit"],.eve-menu button,.eve-menu a,.menu button,.menu a';
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)");
  function btn(e){var t=e.target;if(!t||!t.closest)return null;var b=t.closest(SEL);return (b&&!b.disabled&&b.getAttribute("aria-disabled")!=="true")?b:null;}
  function ripple(b,x,y){
    if(reduce&&reduce.matches)return;
    var r=b.getBoundingClientRect();if(!r.width)return;
    var d=Math.max(r.width,r.height)*2.2,s=document.createElement("span");
    s.className="ship-ripple";s.setAttribute("aria-hidden","true");
    s.style.width=s.style.height=d+"px";
    s.style.left=((x==null?r.left+r.width/2:x)-r.left)+"px";
    s.style.top=((y==null?r.top+r.height/2:y)-r.top)+"px";
    if(getComputedStyle(b).overflow!=="hidden")b.style.overflow="hidden";
    b.appendChild(s);setTimeout(function(){s.remove();},500);
  }
  document.addEventListener("pointerdown",function(e){var b=btn(e);if(!b)return;b.classList.add("ship-pressed");ripple(b,e.clientX,e.clientY);},{passive:true});
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    document.addEventListener(ev,function(e){var b=btn(e);if(b)b.classList.remove("ship-pressed");},{passive:true});
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="Enter"&&e.key!==" ")return;var b=btn(e);if(b)b.classList.add("ship-pressed");
  });
  document.addEventListener("keyup",function(e){
    var b=btn(e);if(b)b.classList.remove("ship-pressed");
  });
  document.addEventListener("click",function(e){
    if(e.detail!==0)return; /* keyboard / programmatic: centre ripple */
    var b=btn(e);if(b)ripple(b,null,null);
  });
})();
