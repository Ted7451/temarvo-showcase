"use strict";
(() => {
  const lang=new URLSearchParams(location.search).get("lang")==="en"?"en":"tr";
  if(lang==="en"){
    document.documentElement.lang="en";
    document.querySelectorAll("[data-en]").forEach(el=>{el.textContent=el.dataset.en;});
    document.querySelectorAll("[data-href-en]").forEach(el=>{el.href=el.dataset.hrefEn;});
    document.querySelectorAll("[data-alt-en]").forEach(el=>{el.alt=el.dataset.altEn;});
  }
  const menu=document.querySelector(".demo-nav-toggle"),nav=document.querySelector(".demo-nav");
  menu?.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav?.classList.toggle("open",open);});
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu?.setAttribute("aria-expanded","false");nav.classList.remove("open");}));
})();
