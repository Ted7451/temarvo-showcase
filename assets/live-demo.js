/* Currency display only. The catalog and server-side order values remain TRY. */
window.TEMARVO_MONEY=(()=>{
 const codes={tr:'TRY',en:'USD',de:'EUR',ru:'RUB',es:'EUR',it:'EUR',fr:'EUR',ar:'EGP',fa:'IRR',zh:'CNY',ja:'JPY',hi:'INR'};
 const locales={tr:'tr-TR',en:'en-US',de:'de-DE',ru:'ru-RU',es:'es-ES',it:'it-IT',fr:'fr-FR',ar:'ar-EG',fa:'fa-IR',zh:'zh-CN',ja:'ja-JP',hi:'hi-IN'};
 const fallback={"USD":[38.52,57.88],"EUR":[36.09,54.22],"RUB":[3164.41,4754.56],"EGP":[2075.77,3118.87],"IRR":[78503150,117951969],"CNY":[257.9,387.5],"JPY":[6263,9410],"INR":[3599.24,5407.91]};
 const dateFallback=1798502551,cacheKey='temarvo-currency-v1';
 let rates=null,rateDate=dateFallback,pending=null,rateNext=0;
 const notes={
 en:'Approximate display in USD. Base catalog prices: 1,990 / 2,990 TRY. Rate date: {date}. Future bank transfers are verified in TRY; payments are not enabled yet.',
 de:'Ungefähre Preise in EUR. Katalogbasis: 1.990 / 2.990 TRY. Kursdatum: {date}. Künftige Überweisungen werden in TRY geprüft; Zahlungen sind noch deaktiviert.',
 ru:'Ориентировочные цены в RUB. Базовые цены: 1 990 / 2 990 TRY. Дата курса: {date}. Будущие переводы проверяются в TRY; оплата пока отключена.',
 es:'Precios aproximados en EUR. Precios base: 1.990 / 2.990 TRY. Fecha del cambio: {date}. Las futuras transferencias se verificarán en TRY; el pago aún no está habilitado.',
 it:'Prezzi indicativi in EUR. Prezzi base: 1.990 / 2.990 TRY. Data del cambio: {date}. I futuri bonifici saranno verificati in TRY; i pagamenti non sono ancora attivi.',
 fr:'Prix indicatifs en EUR. Prix de base : 1 990 / 2 990 TRY. Date du taux : {date}. Les futurs virements seront vérifiés en TRY ; les paiements ne sont pas encore activés.',
 ar:'الأسعار التقريبية بالجنيه المصري EGP. الأسعار الأساسية: ١٬٩٩٠ / ٢٬٩٩٠ TRY. تاريخ سعر الصرف: {date}. ستُراجع التحويلات المستقبلية بالليرة التركية؛ الدفع غير مفعّل بعد.',
 fa:'قیمت‌های تقریبی به ریال ایران IRR. قیمت پایه: ۱٬۹۹۰ / ۲٬۹۹۰ TRY. تاریخ نرخ: {date}. نرخ مرجع ممکن است با بازار متفاوت باشد. حواله‌های آینده به لیر ترکیه بررسی می‌شوند؛ پرداخت هنوز فعال نیست.',
 zh:'价格以人民币 CNY 估算。目录基准价为 1,990 / 2,990 TRY。汇率日期：{date}。未来银行转账将以土耳其里拉核验；目前尚未开放付款。',
 ja:'日本円 JPY の参考価格です。基準価格は 1,990 / 2,990 TRY。為替レートの日付：{date}。将来の銀行振込はトルコリラで確認します。現在は決済未開始です。',
 hi:'भारतीय रुपये INR में अनुमानित कीमतें। मूल कैटलॉग मूल्य: 1,990 / 2,990 TRY। विनिमय दर की तारीख: {date}। भविष्य के बैंक हस्तांतरण की पुष्टि TRY में होगी; भुगतान अभी सक्रिय नहीं है।'
 };
 function digits(code){return code==='JPY'||code==='IRR'?0:2;}
 function rounded(n,code){const m=10**digits(code);return Math.round((n+Number.EPSILON)*m)/m;}
 function pair(code){if(rates?.[code])return [rounded(1990*rates[code],code),rounded(2990*rates[code],code)];return fallback[code];}
 function converted(n,lang){const code=codes[lang]||'USD';if(code==='TRY')return n;const p=pair(code);if(n===0)return 0;for(let premium=0;premium<=12;premium++){const standard=(n-premium*2990)/1990;if(Number.isInteger(standard)&&standard>=0&&standard<=36)return rounded(standard*p[0]+premium*p[1],code);}return rounded(n*(rates?.[code]||p[0]/1990),code);}
 function format(n,lang){const code=codes[lang]||'USD',loc=locales[lang]||'en-US';if(code==='TRY')return new Intl.NumberFormat(loc,{maximumFractionDigits:0,useGrouping:'always'}).format(n)+' TL';return '≈ '+new Intl.NumberFormat(loc,{style:'currency',currency:code,currencyDisplay:'code',minimumFractionDigits:digits(code),maximumFractionDigits:digits(code)}).format(converted(n,lang));}
 function valid(x){return x&&Number.isFinite(x.date)&&x.date>=dateFallback&&x.date<=Date.now()/1000+86400&&Number.isFinite(x.next)&&x.next>x.date&&Object.keys(fallback).every(c=>Number.isFinite(x.rates?.[c])&&x.rates[c]>0);}
 function use(x){rates=x.rates;rateDate=x.date;rateNext=x.next;}
 try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(valid(cached))use(cached);}catch{}
 function refresh(){if(rateNext>Date.now()/1000)return Promise.resolve(false);if(pending)return pending;pending=(async()=>{try{const response=await fetch('https://open.er-api.com/v6/latest/TRY',{credentials:'omit',referrerPolicy:'no-referrer',signal:typeof AbortSignal?.timeout==='function'?AbortSignal.timeout(5000):undefined});if(!response.ok)return false;const data=await response.json();if(data.result!=='success'||data.base_code!=='TRY')return false;const x={date:data.time_last_update_unix,next:data.time_next_update_unix,rates:Object.fromEntries(Object.keys(fallback).map(c=>[c,data.rates?.[c]]))};if(!valid(x)||x.date<rateDate)return false;use(x);try{localStorage.setItem(cacheKey,JSON.stringify(x));}catch{}return true;}catch{return false;}})();return pending;}
 const numeric=/[0-9٠-٩۰-۹][0-9٠-٩۰-۹.,٬\u00a0\u202f ]*\s+TL\b/g;
 function parse(s){const d=s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0)).replace(/[^0-9]/g,'');return Number(d);}
 function bind(el,n,lang){if(!el)return;el.dataset.tvmTry=String(n);el.textContent=format(n,lang);}
 function apply(root,lang){if(lang==='tr'||!root)return;const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walk.nextNode()){const node=walk.currentNode;if(node.parentElement?.closest('script,style,textarea,option,code,noscript,[data-tvm-try],.tvm-fx-note,.original-panel'))continue;if(/TL\b/.test(node.nodeValue))nodes.push(node);}for(const node of nodes){const s=node.nodeValue,frag=document.createDocumentFragment();let last=0,changed=false;for(const match of s.matchAll(numeric)){const n=parse(match[0]);if(![0,1990,2990].includes(n))continue;frag.append(s.slice(last,match.index));const span=document.createElement('span');bind(span,n,lang);frag.append(span);last=match.index+match[0].length;changed=true;}if(changed){frag.append(s.slice(last));node.replaceWith(frag);}}root.querySelectorAll('[data-tvm-try]').forEach(el=>{const n=Number(el.dataset.tvmTry);if(Number.isSafeInteger(n)&&n>=0)el.textContent=format(n,lang);});}
 function dateText(lang){return new Intl.DateTimeFormat(locales[lang]||'en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC',calendar:'gregory'}).format(new Date(rateDate*1000));}
 function note(lang){if(lang==='tr'||!notes[lang])return;let el=document.querySelector('.tvm-fx-note');if(!el){el=document.createElement('div');el.className='tvm-fx-note';el.setAttribute('role','note');const anchor=document.querySelector('body.viewer #viewer-note')||document.querySelector('.marketbar')||document.querySelector('main');if(anchor){if(anchor.id==='viewer-note'||anchor.classList.contains('marketbar'))anchor.after(el);else anchor.prepend(el);}else document.body.append(el);}el.replaceChildren(document.createTextNode(notes[lang].replace('{date}',dateText(lang))+' '));const a=document.createElement('a');a.href='https://www.exchangerate-api.com';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Rates By Exchange Rate API';el.append(a);}
 function init(lang,onUpdate=()=>{}){if(lang==='tr')return;document.querySelectorAll('.benefit-mark').forEach(el=>{if(el.textContent.trim()==='₺'){const part=new Intl.NumberFormat(locales[lang]||'en-US',{style:'currency',currency:codes[lang]||'USD',currencyDisplay:'narrowSymbol'}).formatToParts(0).find(p=>p.type==='currency');el.textContent=part?.value||codes[lang];}});apply(document.body,lang);note(lang);refresh().then(changed=>{if(changed){onUpdate();apply(document.body,lang);note(lang);}});}
 return {codes,format,converted,bind,apply,init};
})();

window.TEMARVO_I18N=(function makeI18n(){
 const languages={tr:'Türkçe',en:'English',de:'Deutsch',ru:'Русский',es:'Español',it:'Italiano',fr:'Français',ar:'العربية',fa:'فارسی',zh:'简体中文',ja:'日本語',hi:'हिन्दी'};
 const locale={tr:'tr-TR',en:'en-US',de:'de-DE',ru:'ru-RU',es:'es-ES',it:'it-IT',fr:'fr-FR',ar:'ar-EG',fa:'fa-IR',zh:'zh-CN',ja:'ja-JP',hi:'hi-IN'};
 function language(v){return Object.hasOwn(languages,v)?v:'en';}
 function direction(l){return l==='ar'||l==='fa'?'rtl':'ltr';}
 function number(n,l){return new Intl.NumberFormat(locale[language(l)],{maximumFractionDigits:0,useGrouping:'always'}).format(n);}
 function count(n,l){if(l==='ru'){const last=n%10,teen=n%100;return n+' '+(last===1&&teen!==11?'тема':last>=2&&last<=4&&(teen<12||teen>14)?'темы':'тем');}const word={tr:'tema',en:n===1?'theme':'themes',de:n===1?'Theme':'Themes',es:n===1?'tema':'temas',it:n===1?'tema':'temi',fr:n===1?'thème':'thèmes',ar:n===1?'قالب':n===2?'قالبان':n>=3&&n<=10?'قوالب':'قالباً',fa:'قالب',zh:'款主题',ja:'テーマ',hi:'थीम'}[l]||'themes';return number(n,l)+' '+word;}
 function basePrice(n,l){return number(n,l)+' TL';}function price(n,l){return window.TEMARVO_MONEY?.format(n,l)||basePrice(n,l);}
 function text(original,l){const map=window.TEMARVO_DICT?.[l];if(!map)return original;const raw=String(original),v=raw.trim(),leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];if(!v)return raw;let result=Object.hasOwn(map,v)?map[v]:null;if(result===null){const m=v.match(/^(\d+) themes?$/);if(m)result=count(Number(m[1]),l);}if(result===null&&/^\d[\d,.]* TL(?: \/ \d[\d,.]* TL)?$/.test(v))result=v.replace(/([\d,.]+) TL/g,(_,n)=>basePrice(Number(n.replace(/[,.]/g,'')),l));if(result===null&&v.startsWith('TEMARVO | ')){const t=v.slice(10);result='TEMARVO | '+(map[t]||t);}if(result===null&&v==='TEMARVO — Documentation')result='TEMARVO — '+map.Documentation;if(result===null&&v.endsWith(' illustrative theme image'))result=v.slice(0,-25)+' '+map['illustrative theme image'];return leading+(result===null?v:result)+trailing;}
 function file(l,k){l=language(l);if(k==='home'||k==='docs')return l==='tr'?'index-tr.html':l==='en'?'index.html':'index-'+l+'.html';if(k==='product')return l==='tr'?'product.html':'product-'+l+'.html';if(k==='cart')return l==='tr'?'cart.html':'cart-'+l+'.html';}
 function load(l,base){l=language(l);if(l==='tr'||l==='en'||window.TEMARVO_DICT?.[l])return Promise.resolve();return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=base+'i18n-'+l+'.js?v=12';s.onload=()=>window.TEMARVO_DICT?.[l]?resolve():reject(Error('Missing language data'));s.onerror=()=>reject(Error('Language data unavailable'));document.head.append(s);});}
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
  if(lang!=="tr"){document.title=document.title.split(" | ")[0]+" | "+I.text("Live demo",lang);const navLabel=document.querySelector(".demo-nav");if(navLabel)navLabel.setAttribute("aria-label",I.text("Site navigation",lang));document.querySelectorAll(".market-right strong,.purchase-amount").forEach(el=>{const n=Number(el.textContent.replace(/[^0-9]/g,""));if(n===1990||n===2990)window.TEMARVO_MONEY.bind(el,n,lang);});if(key==="business")document.querySelector(".demo-site-logo").textContent=(lang==="de"?"Partner für Unternehmenslösungen":lang==="ru"?"Партнёр для бизнеса":I.text("Business solutions partner",lang));}
  document.querySelectorAll(".original-panel .wp-block-group").forEach(el=>{el.lang="en";el.dir="ltr";});
  replacePicker(document.querySelector(".language-link"),lang,l=>"?lang="+l);window.TEMARVO_MONEY.init(lang);
  const menu=document.querySelector(".demo-nav-toggle"),nav=document.querySelector(".demo-nav");
  menu?.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav?.classList.toggle("open",open);});
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu?.setAttribute("aria-expanded","false");nav.classList.remove("open");}));
})();
