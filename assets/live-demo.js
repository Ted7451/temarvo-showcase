window.TEMARVO_I18N=(function makeI18n(){
 const languages={tr:'Türkçe',en:'English',de:'Deutsch',ru:'Русский',es:'Español',it:'Italiano',fr:'Français',ar:'العربية',fa:'فارسی'};
 const locale={tr:'tr-TR',en:'en-US',de:'de-DE',ru:'ru-RU',es:'es-ES',it:'it-IT',fr:'fr-FR',ar:'ar-EG',fa:'fa-IR'};
 function language(v){return Object.hasOwn(languages,v)?v:'en';}
 function direction(l){return l==='ar'||l==='fa'?'rtl':'ltr';}
 function number(n,l){return new Intl.NumberFormat(locale[language(l)],{maximumFractionDigits:0,useGrouping:'always'}).format(n);}
 function count(n,l){if(l==='ru'){const last=n%10,teen=n%100;return n+' '+(last===1&&teen!==11?'тема':last>=2&&last<=4&&(teen<12||teen>14)?'темы':'тем');}const word={tr:'tema',en:n===1?'theme':'themes',de:n===1?'Theme':'Themes',es:n===1?'tema':'temas',it:n===1?'tema':'temi',fr:n===1?'thème':'thèmes',ar:n===1?'قالب':n===2?'قالبان':n>=3&&n<=10?'قوالب':'قالباً',fa:'قالب'}[l]||'themes';return number(n,l)+' '+word;}
 function price(n,l){return number(n,l)+' TL';}
 function text(original,l){const map=window.TEMARVO_DICT?.[l];if(!map)return original;const raw=String(original),v=raw.trim(),leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];if(!v)return raw;let result=Object.hasOwn(map,v)?map[v]:null;if(result===null){const m=v.match(/^(\d+) themes?$/);if(m)result=count(Number(m[1]),l);}if(result===null&&/^\d[\d,.]* TL(?: \/ \d[\d,.]* TL)?$/.test(v))result=v.replace(/([\d,.]+) TL/g,(_,n)=>price(Number(n.replace(/[,.]/g,'')),l));if(result===null&&v.startsWith('TEMARVO | ')){const t=v.slice(10);result='TEMARVO | '+(map[t]||t);}if(result===null&&v==='TEMARVO — Documentation')result='TEMARVO — '+map.Documentation;if(result===null&&v.endsWith(' illustrative theme image'))result=v.slice(0,-25)+' '+map['illustrative theme image'];return leading+(result===null?v:result)+trailing;}
 function file(l,k){l=language(l);if(k==='home'||k==='docs')return l==='tr'?'index-tr.html':l==='en'?'index.html':'index-'+l+'.html';if(k==='product')return l==='tr'?'product.html':'product-'+l+'.html';if(k==='cart')return l==='tr'?'cart.html':'cart-'+l+'.html';}
 function load(l,base){l=language(l);if(l==='tr'||l==='en'||window.TEMARVO_DICT?.[l])return Promise.resolve();return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=base+'i18n-'+l+'.js?v=9';s.onload=()=>window.TEMARVO_DICT?.[l]?resolve():reject(Error('Missing language data'));s.onerror=()=>reject(Error('Language data unavailable'));document.head.append(s);});}
 return {languages,language,direction,number,count,price,text,file,load};
})();
"use strict";
(async () => {
  const I=window.TEMARVO_I18N,lang=I.language(new URLSearchParams(location.search).get("lang")||"tr");await I.load(lang,"../assets/").catch(()=>{});document.documentElement.dir=I.direction(lang);
  function replacePicker(el,lang,href){if(!el)return;const d=document.createElement('details');d.className='lang-picker';const summary=document.createElement('summary');summary.setAttribute('aria-label',lang==='tr'?'Dil':I.text('Language',lang));summary.textContent=lang.toUpperCase()+' ▾';const opt=document.createElement('div');opt.className='lang-options';for(const [l,label] of Object.entries(I.languages)){const a=document.createElement('a');a.href=href(l);a.hreflang=l;a.lang=l;a.dir=I.direction(l);a.textContent=label;if(l===lang)a.setAttribute('aria-current','page');opt.append(a);}d.append(summary,opt);el.replaceWith(d);}
  if(lang!=="tr"){
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-en]").forEach(el=>{el.textContent=I.text(el.dataset.en,lang);});
    document.querySelectorAll("[data-href-en]").forEach(el=>{let href=el.dataset.hrefEn;if(href.startsWith("../index.html"))href="../"+I.file(lang,"home")+href.slice("../index.html".length);else if(href.startsWith("../commercial.html"))href="../"+I.file(lang,"product")+href.slice("../commercial.html".length);else if(href.startsWith("../docs/index.html"))href="../docs/"+I.file(lang,"docs")+href.slice("../docs/index.html".length);href=href.replace(/([?&]lang=)en(?=&|#|$)/g,"$1"+lang);el.href=href;});
    document.querySelectorAll("[data-alt-en]").forEach(el=>{el.alt=I.text(el.dataset.altEn,lang);});
  }
  const key=document.body.dataset.demo;
  if(lang!=="tr"){document.title=document.title.split(" | ")[0]+" | "+I.text("Live demo",lang);const navLabel=document.querySelector(".demo-nav");if(navLabel)navLabel.setAttribute("aria-label",I.text("Site navigation",lang));document.querySelectorAll(".market-right strong,.purchase-amount").forEach(el=>{const n=Number(el.textContent.replace(/[^0-9]/g,""));if(n===1990||n===2990)el.textContent=I.price(n,lang);});if(key==="business")document.querySelector(".demo-site-logo").textContent=(lang==="de"?"Partner für Unternehmenslösungen":lang==="ru"?"Партнёр для бизнеса":I.text("Business solutions partner",lang));}
  document.querySelectorAll(".original-panel .wp-block-group").forEach(el=>{el.lang="en";el.dir="ltr";});
  replacePicker(document.querySelector(".language-link"),lang,l=>"?lang="+l);
  const menu=document.querySelector(".demo-nav-toggle"),nav=document.querySelector(".demo-nav");
  menu?.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav?.classList.toggle("open",open);});
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu?.setAttribute("aria-expanded","false");nav.classList.remove("open");}));
})();
